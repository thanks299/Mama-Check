#!/usr/bin/env node

import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";
import CHEWProfile from "../src/models/CHEWProfile.js";
import MessageTemplate from "../src/models/MessageTemplate.js";

dotenv.config();

const logger = console;

// Message templates for all 5 languages
const messageTemplates = [
  // ==================== ENGLISH TEMPLATES ====================
  {
    name: "Welcome Message - English",
    type: "welcome",
    language: "en",
    content:
      "Welcome to MamaCheck, {{name}}! You'll receive weekly pregnancy tips and reminders for your ANC visits at {{clinic}}. Reply STOP to opt out. MamaCheck is a safety guide, not a doctor.",
    variables: ["name", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 1 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 1,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your first ANC visit at {{clinic}} this week. Your baby's health matters! Reply STOP to unsubscribe.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 2 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 2,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your second ANC visit (ultrasound) at {{clinic}} this week. Early detection saves lives!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 3 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 3,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your third ANC visit at {{clinic}} this week. Regular check-ups ensure a healthy pregnancy.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 4 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 4,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your fourth ANC visit (anomaly scan) at {{clinic}} this week. This is an important scan for your baby.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 5 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 5,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your fifth ANC visit (OGTT test) at {{clinic}} this week. Testing for gestational diabetes is important.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 6 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 6,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your sixth ANC visit (growth scan) at {{clinic}} this week. Monitoring your baby's growth is essential.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 7 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 7,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your seventh ANC visit at {{clinic}} this week. Getting ready for delivery!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 8 - English",
    type: "anc_reminder",
    language: "en",
    milestoneNumber: 8,
    content:
      "Hello {{name}}, you are {{weeks}} weeks pregnant. Time for your eighth ANC visit (birth preparedness) at {{clinic}} this week. Final preparations for safe delivery!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Trusted Contact Reminder - English",
    type: "trusted_reminder",
    language: "en",
    content:
      "Hello, this is MamaCheck. {{womanName}} (your {{relationship}}) has an ANC visit scheduled. Please support her with transport or time to attend {{clinic}}. Thank you for your support!",
    variables: ["womanName", "relationship", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Weekly Check-in - English",
    type: "weekly_checkin",
    language: "en",
    content:
      "Hello {{name}}, you are {{week}} weeks pregnant. How are you feeling? Reply with the number for any symptom:\n\n1-Heavy bleeding\n2-Severe headache\n3-Swollen face/hands\n4-Blurry vision\n5-Fever\n6-Reduced baby movement\n7-Severe abdominal pain\n8-Convulsion\n0-No symptoms\n\nReply with numbers separated by commas (e.g., 1,5). MamaCheck is a safety guide.",
    variables: ["name", "week"],
    isActive: true,
    version: 1,
  },
  {
    name: "Triage GREEN - English",
    type: "triage_green",
    language: "en",
    content:
      "✓ Thank you for your report. You reported no danger signs. Continue with your normal activities and scheduled ANC visits. MamaCheck is a safety guide, not a doctor.",
    variables: [],
    isActive: true,
    version: 1,
  },
  {
    name: "Triage YELLOW - English",
    type: "triage_yellow",
    language: "en",
    content:
      "⚠️ ATTENTION: You reported symptoms that need medical attention. Please visit your clinic within 24 hours for assessment. MamaCheck is a safety guide, not a doctor.",
    variables: [],
    isActive: true,
    version: 1,
  },
  {
    name: "Triage RED - English",
    type: "triage_red",
    language: "en",
    content:
      "⚠️ URGENT: You reported serious symptoms. This requires IMMEDIATE medical attention. Go to your health facility NOW. Do not wait. MamaCheck is a safety guide, not a doctor.",
    variables: [],
    isActive: true,
    version: 1,
  },
  {
    name: "Missed Visit Reminder - English",
    type: "missed_visit",
    language: "en",
    content:
      "Dear {{name}}, you missed your ANC visit scheduled for week {{week}}. Please visit {{clinic}} as soon as possible. Your baby's health is important.",
    variables: ["name", "week", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Follow-up Reminder - English",
    type: "followup_reminder",
    language: "en",
    content:
      "Reminder: We haven't heard from you this week. Please reply with 0 if you're feeling well, or the number for any symptoms. Your health is important to us.",
    variables: [],
    isActive: true,
    version: 1,
  },
  {
    name: "Appointment Reminder - English",
    type: "appointment_reminder",
    language: "en",
    content:
      "📅 Appointment Reminder: Your ANC visit is scheduled for {{date}} (in {{days}} days) at {{clinic}}. Please come on time. Reply STOP to unsubscribe.",
    variables: ["date", "days", "clinic"],
    isActive: true,
    version: 1,
  },

  // ==================== PIDGIN TEMPLATES ====================
  {
    name: "Welcome Message - Pidgin",
    type: "welcome",
    language: "pidgin",
    content:
      "Welcome to MamaCheck, {{name}}! You go receive tips for pregnancy and reminder for your ANC visit for {{clinic}}. Reply STOP if you no want message again. MamaCheck na guide, no be doctor.",
    variables: ["name", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 1 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 1,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your first ANC visit for {{clinic}} this week. Your pikin health matter! Reply STOP if you no want message again.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 2 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 2,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your second ANC visit (ultrasound) for {{clinic}} this week. Early detection fit save life!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 3 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 3,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your third ANC visit for {{clinic}} this week. Regular check-up dey ensure say your pikin go born well.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 4 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 4,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your fourth ANC visit (anomaly scan) for {{clinic}} this week. This scan dey important for your pikin.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 5 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 5,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your fifth ANC visit (OGTT test) for {{clinic}} this week. Testing for sugar diabetes dey important.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 6 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 6,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your sixth ANC visit (growth scan) for {{clinic}} this week. We need check say your pikin dey grow well.",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 7 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 7,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your seventh ANC visit for {{clinic}} this week. We dey prepare for your delivery!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 8 - Pidgin",
    type: "anc_reminder",
    language: "pidgin",
    milestoneNumber: 8,
    content:
      "Hello {{name}}, you dey {{weeks}} weeks pregnant. Time for your eighth ANC visit (birth preparedness) for {{clinic}} this week. Final preparation for safe delivery!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Trusted Contact Reminder - Pidgin",
    type: "trusted_reminder",
    language: "pidgin",
    content:
      "Hello, this na MamaCheck. {{womanName}} (your {{relationship}}) get ANC visit wey dey come. Please help her with transport or time to go {{clinic}}. Thank you for your support!",
    variables: ["womanName", "relationship", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Weekly Check-in - Pidgin",
    type: "weekly_checkin",
    language: "pidgin",
    content:
      "Hello {{name}}, you dey {{week}} weeks pregnant. How body? Reply with number for any symptom wey you get:\n\n1-Heavy bleeding\n2-Serious headache\n3-Swollen face/hand\n4-Eye no see well\n5-Fever\n6-Pikin no dey move well\n7-Serious belle pain\n8-Fainting/Convulsion\n0-No problem - I dey fine\n\nReply with numbers join with comma (e.g., 1,5). MamaCheck na guide.",
    variables: ["name", "week"],
    isActive: true,
    version: 1,
  },
  {
    name: "Triage GREEN - Pidgin",
    type: "triage_green",
    language: "pidgin",
    content:
      "✓ Thank you for your report. You report say you no get any symptom. Continue with your normal activities and ANC visits. MamaCheck na guide, no be doctor.",
    variables: [],
    isActive: true,
    version: 1,
  },
  {
    name: "Triage YELLOW - Pidgin",
    type: "triage_yellow",
    language: "pidgin",
    content:
      "⚠️ ATTENTION: You report symptoms wey need doctor attention. Please go your clinic within 24 hours for check-up. MamaCheck na guide, no be doctor.",
    variables: [],
    isActive: true,
    version: 1,
  },
  {
    name: "Triage RED - Pidgin",
    type: "triage_red",
    language: "pidgin",
    content:
      "⚠️ URGENT: You report serious symptoms. You need go hospital NOW. No wait. MamaCheck na guide, no be doctor.",
    variables: [],
    isActive: true,
    version: 1,
  },

  // ==================== YORUBA TEMPLATES ====================
  {
    name: "Welcome Message - Yoruba",
    type: "welcome",
    language: "yo",
    content:
      "Kaabọ si MamaCheck, {{name}}! Iwọ yoo gba awọn imọran oyun ọsẹ ati awọn olurannileti fun awọn ibẹwo ANC rẹ ni {{clinic}}. Dahun STOP lati yọọ kuro. MamaCheck jẹ itọsọna aabo, kii ṣe dokita.",
    variables: ["name", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 1 - Yoruba",
    type: "anc_reminder",
    language: "yo",
    milestoneNumber: 1,
    content:
      "Hello {{name}}, o loyun ọsẹ {{weeks}}. Akoko fun ibẹwo ANC akọkọ rẹ ni {{clinic}} ni ọsẹ yii. Ilera ọmọ rẹ ṣe pataki!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Weekly Check-in - Yoruba",
    type: "weekly_checkin",
    language: "yo",
    content:
      "Hello {{name}}, o loyun ọsẹ {{week}}. Bawo ni ara rẹ? Dahun pẹlu nọmba fun eyikeyi aami aisan ti o ni:\n\n1-Ìṣàn ẹ̀jẹ̀ líle\n2-Orí fífọ́ líle\n3-Ojú tàbí ọwọ́ wíwú\n4-Ojú ṣókùnkùn\n5-Iba\n6-Ìṣun ọmọ kéré\n7-Inú ríro líle\n8-Ìpàdánu àìmọ̀kan\n0-Kò sí nkankan\n\nDahun pẹlu awọn nọmba (e.g., 1,5). MamaCheck jẹ itọsọna.",
    variables: ["name", "week"],
    isActive: true,
    version: 1,
  },

  // ==================== HAUSA TEMPLATES ====================
  {
    name: "Welcome Message - Hausa",
    type: "welcome",
    language: "ha",
    content:
      "Barka da zuwa MamaCheck, {{name}}! Za ku karɓi shawarwarin ciki na mako-mako da tunatarwa don ziyarar ANC a {{clinic}}. Amsa STOP don ficewa. MamaCheck jagora ne na aminci, ba likita ba ne.",
    variables: ["name", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 1 - Hausa",
    type: "anc_reminder",
    language: "ha",
    milestoneNumber: 1,
    content:
      "Sannu {{name}}, kina da ciki mako {{weeks}}. Lokaci yayi don ziyarar ANC ta farko a {{clinic}} a wannan makon. Lafiyar jaririnka tana da mahimmanci!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Weekly Check-in - Hausa",
    type: "weekly_checkin",
    language: "ha",
    content:
      "Sannu {{name}}, kina da ciki mako {{week}}. Yaya jiki? Amsa da lambar don duk wata alamar da kuke da ita:\n\n1-Zubar jini mai yawa\n2-Ciwon kai mai tsanani\n3-Kumburin fuska/hannu\n4-Ganin da ba a gani ba\n5-Zazzabi\n6-Rage motsin jariri\n7-Ciwan ciki mai tsanani\n8-Mace-fadi\n0-Babu komai - Ina lafiya\n\nAmsa da lambobi (misali, 1,5). MamaCheck jagora ne.",
    variables: ["name", "week"],
    isActive: true,
    version: 1,
  },

  // ==================== IGBO TEMPLATES ====================
  {
    name: "Welcome Message - Igbo",
    type: "welcome",
    language: "ig",
    content:
      "Nnọọ na MamaCheck, {{name}}! Ị ga-enweta ndụmọdụ ime ime kwa izu na ihe ncheta maka nleta ANC gị na {{clinic}}. Zaghachi STOP ịpụ. MamaCheck bụ ntuziaka nchekwa, ọ bụghị dọkịta.",
    variables: ["name", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "ANC Reminder - Milestone 1 - Igbo",
    type: "anc_reminder",
    language: "ig",
    milestoneNumber: 1,
    content:
      "Ndewo {{name}}, ị dị ime izu {{weeks}}. Oge eruola maka nleta ANC mbụ gị na {{clinic}} n'izu a. Ahụike nwa gị dị mkpa!",
    variables: ["name", "weeks", "clinic"],
    isActive: true,
    version: 1,
  },
  {
    name: "Weekly Check-in - Igbo",
    type: "weekly_checkin",
    language: "ig",
    content:
      "Ndewo {{name}}, ị dị ime izu {{week}}. Kedu ahụ́ gị? Zaghachi na nọmba maka ihe mgbaàmà ọ bụla ị nwere:\n\n1-Ọbara na-agbapụta\n2-Isi ọwụwa siri ike\n3-Ọnụ ma ọ bụ aka zaa\n4-Ọhụ̀ ụkọ\n5-Ahụ ọkụ\n6-Mbelata mmegharị nwa\n7-Afọ mgbu siri ike\n8-Ọdụdọ\n0-Ọnweghị - Ahụ́ dị m mma\n\nZaghachi na nọmba (eg, 1,5). MamaCheck bụ ntuziaka nchekwa.",
    variables: ["name", "week"],
    isActive: true,
    version: 1,
  },
];

// Default admin user
const createAdminUser = async () => {
  const adminPassword = await bcrypt.hash(
    process.env.SEED_ADMIN_PASSWORD || "Admin@123",
    10,
  );

  const admin = {
    name: "System Administrator",
    phone: "+2348000000000",
    email: "admin@mamacheck.org",
    password: adminPassword,
    role: "admin",
    preferredLanguage: "en",
    consent: {
      sms: true,
      dataProcessing: true,
      consentDate: new Date(),
    },
  };

  const existingAdmin = await User.findOne({ phone: admin.phone });
  if (!existingAdmin) {
    return await User.create(admin);
  }
  return existingAdmin;
};

// Default CHEW user for testing
const createTestCHEW = async () => {
  const chewPassword = await bcrypt.hash(
    process.env.SEED_CHEW_PASSWORD || "Chew@123",
    10,
  );

  const chew = {
    name: "Test CHEW Worker",
    phone: "+2348012345678",
    email: "testchew@mamacheck.org",
    password: chewPassword,
    role: "chew",
    preferredLanguage: "en",
    consent: {
      sms: true,
      dataProcessing: true,
      consentDate: new Date(),
    },
  };

  const existingCHEW = await User.findOne({ phone: chew.phone });
  if (!existingCHEW) {
    const chewUser = await User.create(chew);

    // Create CHEW profile
    const chewProfile = {
      userId: chewUser._id,
      phcId: "PHC001",
      phcName: "Primary Health Centre Test",
      phcAddress: "123 Test Street",
      lga: "Test LGA",
      state: "Test State",
      registrationCode: "CHWTEST001",
      isActive: true,
      settings: {
        smsAlerts: true,
        dailyDigest: true,
        language: "en",
      },
    };

    await CHEWProfile.create(chewProfile);
    return chewUser;
  }
  return existingCHEW;
};

async function seedDatabase() {
  try {
    // Connect to MongoDB
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/mamacheck";
    await mongoose.connect(mongoURI);
    logger.log("✅ Connected to MongoDB");

    // Clear existing templates (optional - comment out if you want to keep existing)
    await MessageTemplate.deleteMany({});
    logger.log("🗑️ Cleared existing message templates");

    // Insert message templates
    const insertedTemplates =
      await MessageTemplate.insertMany(messageTemplates);
    logger.log(`✅ Inserted ${insertedTemplates.length} message templates`);

    // Create admin user
    const admin = await createAdminUser();
    logger.log(`✅ Admin user created: ${admin.phone} (Password: ${process.env.SEED_ADMIN_PASSWORD || "Admin@123"})`);

    // Create test CHEW
    const testCHEW = await createTestCHEW();
    logger.log(`✅ Test CHEW created: ${testCHEW.phone} (Password: ${process.env.SEED_CHEW_PASSWORD || "Chew@123"})`);

    // Print summary
    logger.log("\n📊 SEEDING COMPLETE!");
    logger.log("=".repeat(50));
    logger.log(`📝 Message Templates: ${insertedTemplates.length}`);
    logger.log(`👤 Admin User: ${admin.phone} / ${process.env.SEED_ADMIN_PASSWORD || "Admin@123"}`);
    logger.log(`👤 Test CHEW: ${testCHEW.phone} / ${process.env.SEED_CHEW_PASSWORD || "Chew@123"}`);
    logger.log(`🏥 CHEW Registration Code: CHWTEST001`);
    logger.log("=".repeat(50));
    logger.log("\n🚀 You can now start the server with: npm run dev");

    process.exit(0);
  } catch (error) {
    logger.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

// Run the seed function
await seedDatabase();
