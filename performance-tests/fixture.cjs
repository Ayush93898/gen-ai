require("../Backend/node_modules/dotenv").config({
  path: require("node:path").resolve(__dirname, "../Backend/.env"),
  quiet: true,
});

const bcrypt = require("../Backend/node_modules/bcryptjs");
const mongoose = require("../Backend/node_modules/mongoose");
const userModel = require("../Backend/src/models/user.model");
const reportModel = require("../Backend/src/models/interviewReport.model");
const blacklistModel = require("../Backend/src/models/blacklist.model");

const assertTestDatabase = () => {
  if (process.env.PERF_TEST_DATABASE_ISOLATED !== "true") {
    throw new Error("Refusing fixture operation without PERF_TEST_DATABASE_ISOLATED=true.");
  }

  const connectionString = process.env.MONGODB_URI || "";
  const authority = connectionString
    .replace(/^mongodb(?:\+srv)?:\/\//i, "")
    .split(/[/?#]/)[0];
  const host = authority.split("@").pop()?.replace(/:\d+$/, "").toLowerCase();
  const isLoopback = ["localhost", "127.0.0.1", "::1"].includes(host);

  if (!isLoopback && process.env.PERF_REMOTE_DATABASE_CONFIRMED !== "true") {
    throw new Error("Remote databases require PERF_REMOTE_DATABASE_CONFIRMED=true.");
  }
  if (!connectionString) {
    throw new Error("MONGODB_URI is not configured.");
  }
}

const getTestEmail = () => {
  const email = process.env.PERF_TEST_EMAIL || "";
  if (!/^perfqa-[a-f0-9]{12}@example\.test$/i.test(email)) {
    throw new Error("PERF_TEST_EMAIL must use the generated perfqa-<12 hex>@example.test form.");
  }
  return email.toLowerCase();
};

async function seed() {
  assertTestDatabase();
  const email = getTestEmail();
  const password = process.env.PERF_TEST_PASSWORD;
  if (!password || password.length < 20) {
    throw new Error("PERF_TEST_PASSWORD must be a generated test-only password of at least 20 characters.");
  }

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  const existing = await userModel.findOne({ email }).select("_id");
  if (existing) {
    throw new Error("The generated synthetic test account already exists; refusing to overwrite it.");
  }

  const username = email.slice(0, email.indexOf("@"));
  const user = await userModel.create({
    username,
    email,
    password: await bcrypt.hash(password, 10),
  });

  try {
    const reportData = {
      user: user._id,
      jobDescription: "Synthetic role used only for local performance testing.",
      resume: "Synthetic resume text. No real personal information.",
      selfDescription: "Synthetic test candidate profile.",
      matchScore: 82,
      technicalQuestions: [{
        question: "How would you design a reliable API?",
        intention: "Assess API design fundamentals.",
        answer: "Define contracts, validate inputs, handle failures, and test behavior.",
      }],
      behavioralQuestion: [{
        question: "Describe a challenging project.",
        intention: "Assess structured communication.",
        answer: "Use a concise situation, task, action, and result structure.",
      }],
      skillGaps: [{ skill: "Synthetic skill", severity: "low" }],
      preparationPlans: [{ day: 1, focus: "Synthetic practice", tasks: ["Review API design"] }],
    };
    const reports = await reportModel.insertMany(
      Array.from({ length: 20 }, (_, index) => ({
        ...reportData,
        title: `Synthetic Performance Engineer ${index + 1}`,
      })),
    );
    const revokedTokens = Array.from({ length: 500 }, (_, index) => ({
      token: `${username}-revoked-${index}`,
    }));
    await blacklistModel.insertMany(revokedTokens);

    console.log(JSON.stringify({
      reportId: String(reports[0]._id),
      reportsSeeded: reports.length,
      syntheticRevokedTokensSeeded: revokedTokens.length,
    }));
  } catch (error) {
    await reportModel.deleteMany({ user: user._id });
    await blacklistModel.deleteMany({ token: { $regex: `^${username}-revoked-` } });
    await userModel.deleteOne({ _id: user._id });
    throw error;
  }
}

async function cleanup() {
  assertTestDatabase();
  const email = getTestEmail();
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  const user = await userModel.findOne({ email }).select("_id username");
  if (!user || !user.username.startsWith("perfqa-")) {
    console.log(JSON.stringify({
      reportsDeleted: 0,
      syntheticRevokedTokensDeleted: 0,
      usersDeleted: 0,
    }));
    return;
  }

  const reports = await reportModel.deleteMany({ user: user._id });
  const revokedTokens = await blacklistModel.deleteMany({
    token: { $regex: `^${user.username}-revoked-` },
  });
  const deletedUser = await userModel.deleteOne({ _id: user._id });
  console.log(JSON.stringify({
    reportsDeleted: reports.deletedCount || 0,
    syntheticRevokedTokensDeleted: revokedTokens.deletedCount || 0,
    usersDeleted: deletedUser.deletedCount || 0,
  }));
}

function collectStages(value, stages = []) {
  if (!value || typeof value !== "object") {
    return stages;
  }
  if (typeof value.stage === "string") {
    stages.push(value.stage);
  }
  for (const child of Object.values(value)) {
    collectStages(child, stages);
  }
  return stages;
}

async function explain() {
  assertTestDatabase();
  const email = getTestEmail();
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  const user = await userModel.findOne({ email }).select("_id");
  if (!user) {
    throw new Error("Synthetic test account is missing; seed the fixture first.");
  }

  const blacklistPlan = await blacklistModel
    .findOne({ token: `${email.split("@")[0]}-missing-token` })
    .explain("executionStats");
  const reportPlan = await reportModel
    .find({ user: user._id })
    .sort({ createdAt: -1 })
    .explain("executionStats");
  console.log(JSON.stringify({
    blacklistLookup: {
      stages: [...new Set(collectStages(blacklistPlan.queryPlanner.winningPlan))],
      documentsExamined: blacklistPlan.executionStats.totalDocsExamined,
      keysExamined: blacklistPlan.executionStats.totalKeysExamined,
    },
    reportsList: {
      stages: [...new Set(collectStages(reportPlan.queryPlanner.winningPlan))],
      documentsExamined: reportPlan.executionStats.totalDocsExamined,
      keysExamined: reportPlan.executionStats.totalKeysExamined,
    },
  }));
}

const operation = process.argv[2];
if (!["seed", "cleanup", "explain"].includes(operation)) {
  console.error("Usage: node fixture.cjs seed|cleanup|explain");
  process.exitCode = 2;
} else {
  const task = { seed, cleanup, explain }[operation];
  task()
    .catch((error) => {
      console.error(`Performance fixture ${operation} failed: ${error.message}`);
      process.exitCode = 1;
    })
    .finally(async () => {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    });
}
