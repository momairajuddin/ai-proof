import { db, rolesTable, emergingRolesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  const existingRoles = await db.select().from(rolesTable);
  if (existingRoles.length === 0) {
    await db.insert(rolesTable).values([
      {
        name: "Software Engineer",
        riskLevel: "Low",
        explanation:
          "Software engineers who embrace AI tools will become more productive. AI assists with code generation, debugging, and testing, but human creativity, architecture decisions, and complex problem-solving remain essential.",
        transformedRole: "AI-Augmented Engineer",
        transformedDescription:
          "An AI-Augmented Engineer leverages AI-powered development tools, copilots, and automation to dramatically increase productivity while focusing on architecture, system design, and complex problem-solving that AI cannot handle alone.",
        trainingPlan: {
          beginner:
            "Learn prompt engineering basics, explore GitHub Copilot and ChatGPT for code generation, understand AI-assisted debugging workflows",
          intermediate:
            "Master AI-powered code review tools, implement CI/CD pipelines with AI testing, learn to architect systems that integrate AI services",
          advanced:
            "Design AI-first development workflows, build custom AI coding assistants, lead teams in AI-augmented development practices",
        },
      },
      {
        name: "L1 IT Support Analyst",
        riskLevel: "High",
        explanation:
          "L1 IT support roles are highly susceptible to AI automation. AI chatbots and virtual assistants can now handle password resets, troubleshoot common issues, triage tickets, and resolve routine support requests faster and more consistently than humans.",
        transformedRole: null,
        transformedDescription: null,
        trainingPlan: {
          beginner:
            "Understand how AI testing tools work (Testim, Mabl, Applitools), learn basic test automation frameworks",
          intermediate:
            "Transition to AI QA Engineering, learn to design AI-powered test strategies and validate AI model outputs",
          advanced:
            "Specialize in AI system testing, learn to test ML models for bias and reliability, master performance testing of AI applications",
        },
      },
      {
        name: "Scrum Master",
        riskLevel: "Medium",
        explanation:
          "AI project management tools can automate sprint planning, progress tracking, and reporting. However, the human elements of coaching, conflict resolution, and organizational change management remain valuable but the role will evolve significantly.",
        transformedRole: "AI Workflow Orchestrator",
        transformedDescription:
          "An AI Workflow Orchestrator manages human-AI collaboration workflows, optimizes team processes using AI insights, and ensures seamless integration of AI tools into development lifecycles while maintaining team dynamics and agile principles.",
        trainingPlan: {
          beginner:
            "Explore AI project management tools (Linear, Notion AI, Jira AI features), understand AI-driven analytics for sprint metrics",
          intermediate:
            "Learn to design AI-augmented workflows, implement AI-powered retrospectives and capacity planning, master change management for AI adoption",
          advanced:
            "Lead organizational AI transformation initiatives, design AI governance frameworks for development teams, build custom AI workflow automation systems",
        },
      },
    ]);
    console.log("Inserted 3 roles");
  } else {
    console.log(`Roles already exist (${existingRoles.length}), skipping`);
  }

  const existingEmerging = await db.select().from(emergingRolesTable);
  if (existingEmerging.length === 0) {
    await db.insert(emergingRolesTable).values([
      {
        name: "AI Product Strategist",
        description:
          "Defines product vision and roadmap for AI-powered products. Bridges the gap between business goals, user needs, and AI capabilities to create products that leverage machine learning and automation effectively.",
        skills: [
          "AI/ML fundamentals",
          "Product management",
          "Data analysis",
          "User research",
          "Business strategy",
          "Prompt engineering",
          "Ethics in AI",
        ],
        trainingPlan: {
          beginner:
            "Learn AI/ML fundamentals through online courses, study successful AI products and their strategies, understand basic data literacy and analytics",
          intermediate:
            "Master product metrics for AI features, learn A/B testing for AI-driven experiences, study AI ethics and responsible AI frameworks",
          advanced:
            "Lead AI product strategy for enterprise organizations, design AI-first product architectures, develop AI governance and compliance frameworks",
        },
      },
      {
        name: "AI QA Engineer",
        description:
          "Specializes in testing and quality assurance for AI/ML systems. Validates model accuracy, detects bias, ensures data quality, and builds automated testing pipelines for machine learning models and AI-powered features.",
        skills: [
          "ML model evaluation",
          "Data quality assessment",
          "Bias detection",
          "Test automation",
          "Python/SQL",
          "Statistical analysis",
          "CI/CD for ML",
        ],
        trainingPlan: {
          beginner:
            "Learn Python for data analysis, understand ML model basics and evaluation metrics, explore AI testing frameworks like Great Expectations",
          intermediate:
            "Master ML model validation techniques, build automated data quality pipelines, learn bias detection and fairness metrics",
          advanced:
            "Design end-to-end ML testing strategies, implement MLOps pipelines, lead AI quality initiatives across organizations",
        },
      },
      {
        name: "AI Data Pipeline Architect",
        description:
          "Designs and builds scalable data infrastructure that powers AI/ML systems. Creates efficient data pipelines for training data collection, processing, feature engineering, and model serving at scale.",
        skills: [
          "Data engineering",
          "Cloud platforms (AWS/GCP/Azure)",
          "Apache Spark/Kafka",
          "Python",
          "SQL",
          "MLOps",
          "Data modeling",
          "Infrastructure as Code",
        ],
        trainingPlan: {
          beginner:
            "Learn cloud platform basics (AWS/GCP), understand data pipeline fundamentals, study SQL and Python for data engineering",
          intermediate:
            "Master Apache Spark and Kafka for real-time data processing, learn feature store design, implement data versioning with DVC",
          advanced:
            "Design enterprise-scale ML data platforms, implement real-time feature serving systems, lead data infrastructure teams for AI-first organizations",
        },
      },
    ]);
    console.log("Inserted 3 emerging roles");
  } else {
    console.log(`Emerging roles already exist (${existingEmerging.length}), skipping`);
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
