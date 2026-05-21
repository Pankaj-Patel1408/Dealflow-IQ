import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Lead from './models/Lead.js';
import Developer from './models/Developer.js';

const MONGO_URI = process.env.MONGODB_URI;
if (!MONGO_URI) {
  console.error('MONGODB_URI not set in .env');
  process.exit(1);
}

const subDays = (date: Date, days: number): Date => {
  const d = new Date(date);
  d.setDate(d.getDate() - days);
  return d;
};

interface DevSeedData {
  name: string;
  email: string;
  password: string;
  jobTitle: string;
  skills: string[];
  experienceYears: number;
  availability: 'Free' | 'In Project' | 'Notice Period' | 'Unavailable';
  availableFrom?: Date;
}

async function seed(): Promise<void> {
  await mongoose.connect(MONGO_URI!);
  console.log('Connected to MongoDB');

  await Promise.all([User.deleteMany(), Lead.deleteMany(), Developer.deleteMany()]);
  console.log('Cleared existing data');

  const salesUsers = await User.create([
    { name: 'Alex Rivera', email: 'sales@dealflowiq.com', password: 'password123', role: 'sales' },
    { name: 'Jordan Lee', email: 'jordan@dealflowiq.com', password: 'password123', role: 'sales' },
  ]);
  const [alex, jordan] = salesUsers;

  const devData: DevSeedData[] = [
    { name: 'Priya Sharma', email: 'dev@dealflowiq.com', password: 'password123', jobTitle: 'Full Stack Developer', skills: ['React', 'Node.js', 'MongoDB'], experienceYears: 4, availability: 'Free' },
    { name: 'Kai Tanaka', email: 'kai@dealflowiq.com', password: 'password123', jobTitle: 'Backend Engineer', skills: ['Java', 'Spring Boot', 'AWS', 'PostgreSQL'], experienceYears: 6, availability: 'In Project', availableFrom: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
    { name: 'Sam Okonkwo', email: 'sam@dealflowiq.com', password: 'password123', jobTitle: 'Frontend Developer', skills: ['React', 'Vue.js', 'TypeScript', 'Figma'], experienceYears: 3, availability: 'Free' },
    { name: 'Mia Chen', email: 'mia@dealflowiq.com', password: 'password123', jobTitle: 'DevOps Engineer', skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform'], experienceYears: 5, availability: 'Unavailable' },
    { name: 'Ravi Patel', email: 'ravi@dealflowiq.com', password: 'password123', jobTitle: 'Mobile Developer', skills: ['React Native', 'Flutter', 'iOS', 'Android'], experienceYears: 4, availability: 'Notice Period', availableFrom: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000) },
  ];

  for (const d of devData) {
    const user = await User.create({ name: d.name, email: d.email, password: d.password, role: 'developer' });
    await Developer.create({ userId: user._id, jobTitle: d.jobTitle, skills: d.skills, experienceYears: d.experienceYears, availability: d.availability, availableFrom: d.availableFrom });
  }
  console.log('Created developer profiles');

  const now = new Date();

  const leads = await Lead.create([
    {
      clientName: 'Jennifer Walsh', company: 'TechCorp Solutions', contactEmail: 'j.walsh@techcorp.com', contactPhone: '+1-555-0101', source: 'LinkedIn',
      requirementSummary: 'Need a team to build a customer-facing React portal integrated with their SAP backend.',
      skillTags: ['React', 'SAP', 'Node.js'], estimatedDealValue: 120000, assignedTo: alex._id, stage: 'Qualified',
      lastActivityAt: subDays(now, 2),
      stageHistory: [{ stage: 'Lead', changedBy: alex._id, createdAt: subDays(now, 10) }, { stage: 'Qualified', changedBy: alex._id, createdAt: subDays(now, 2) }],
      notes: [{ text: 'Initial call went well. They have budget approved for Q3.', author: alex._id, createdAt: subDays(now, 10) }, { text: 'Sent technical questionnaire. Awaiting response.', author: alex._id, createdAt: subDays(now, 2) }],
    },
    {
      clientName: 'Marcus Blake', company: 'FinEdge Capital', contactEmail: 'mblake@finedge.io', contactPhone: '+1-555-0202', source: 'Referral',
      requirementSummary: 'Looking for a team to build a trading dashboard with real-time data feeds.',
      skillTags: ['React', 'WebSocket', 'AWS', 'Python'], estimatedDealValue: 250000, assignedTo: jordan._id, stage: 'Proposal Sent',
      lastActivityAt: subDays(now, 1),
      stageHistory: [{ stage: 'Lead', changedBy: jordan._id, createdAt: subDays(now, 14) }, { stage: 'Qualified', changedBy: jordan._id, createdAt: subDays(now, 8) }, { stage: 'Proposal Sent', changedBy: jordan._id, createdAt: subDays(now, 1) }],
      notes: [{ text: 'High-value client referred by previous customer. Very engaged.', author: jordan._id, createdAt: subDays(now, 14) }],
    },
    {
      clientName: 'Aisha Obi', company: 'HealthFirst Inc.', contactEmail: 'aobi@healthfirst.com', contactPhone: '+1-555-0303', source: 'Inbound',
      requirementSummary: 'EHR integration and patient portal development with HIPAA compliance.',
      skillTags: ['React', 'Java', 'Spring Boot', 'PostgreSQL'], estimatedDealValue: 180000, assignedTo: alex._id, stage: 'Negotiation',
      lastActivityAt: subDays(now, 3),
      stageHistory: [{ stage: 'Lead', changedBy: alex._id, createdAt: subDays(now, 20) }, { stage: 'Qualified', changedBy: alex._id, createdAt: subDays(now, 15) }, { stage: 'Proposal Sent', changedBy: alex._id, createdAt: subDays(now, 10) }, { stage: 'Negotiation', changedBy: alex._id, createdAt: subDays(now, 3) }],
      notes: [{ text: 'They want a 10% discount on the proposal. Escalating to management.', author: alex._id, createdAt: subDays(now, 3) }],
    },
    {
      clientName: 'Tom Bradley', company: 'RetailFlow Inc.', contactEmail: 'tom@retailflow.com', contactPhone: '+1-555-0404', source: 'Cold Outreach',
      requirementSummary: 'E-commerce platform migration from legacy PHP to modern React + Node.js.',
      skillTags: ['React', 'Node.js', 'MySQL'], estimatedDealValue: 90000, assignedTo: jordan._id, stage: 'Lead',
      lastActivityAt: subDays(now, 12),
      stageHistory: [{ stage: 'Lead', changedBy: jordan._id, createdAt: subDays(now, 12) }],
      notes: [{ text: 'First email sent. No response yet.', author: jordan._id, createdAt: subDays(now, 12) }],
    },
    {
      clientName: 'Sunita Nair', company: 'LogiTrak Systems', contactEmail: 'snair@logitrak.com', contactPhone: '+1-555-0505', source: 'LinkedIn',
      requirementSummary: 'Supply chain visibility platform with IoT data integration.',
      skillTags: ['React', 'Node.js', 'AWS', 'IoT'], estimatedDealValue: 310000, assignedTo: alex._id, stage: 'Qualified',
      lastActivityAt: subDays(now, 9),
      stageHistory: [{ stage: 'Lead', changedBy: alex._id, createdAt: subDays(now, 18) }, { stage: 'Qualified', changedBy: alex._id, createdAt: subDays(now, 9) }],
      notes: [{ text: 'Demo call scheduled for next week — confirmed.', author: alex._id, createdAt: subDays(now, 9) }],
    },
    {
      clientName: 'Elena Vasquez', company: 'CloudBase Corp', contactEmail: 'evasquez@cloudbase.com', contactPhone: '+1-555-0606', source: 'Referral',
      requirementSummary: 'Cloud migration strategy and DevOps automation implementation.',
      skillTags: ['AWS', 'Docker', 'Terraform', 'Node.js'], estimatedDealValue: 200000, assignedTo: alex._id, stage: 'Won',
      lastActivityAt: subDays(now, 5),
      stageHistory: [{ stage: 'Lead', changedBy: alex._id, createdAt: subDays(now, 30) }, { stage: 'Won', changedBy: alex._id, createdAt: subDays(now, 5) }],
      wonData: { dealValue: 195000, successFactor: 'Strong technical team and competitive pricing', closedAt: subDays(now, 5) },
      notes: [{ text: 'Contract signed! Project kickoff scheduled for next Monday.', author: alex._id, createdAt: subDays(now, 5) }],
    },
    {
      clientName: 'Omar Hassan', company: 'EduTech Global', contactEmail: 'ohassan@edutech.global', contactPhone: '+1-555-0707', source: 'Inbound',
      requirementSummary: 'LMS platform development with video streaming and live class features.',
      skillTags: ['React', 'Node.js', 'AWS', 'WebRTC'], estimatedDealValue: 160000, assignedTo: jordan._id, stage: 'Won',
      lastActivityAt: subDays(now, 15),
      stageHistory: [{ stage: 'Lead', changedBy: jordan._id, createdAt: subDays(now, 40) }, { stage: 'Won', changedBy: jordan._id, createdAt: subDays(now, 15) }],
      wonData: { dealValue: 160000, successFactor: 'Quick proposal turnaround and domain expertise in EdTech', closedAt: subDays(now, 15) },
      notes: [{ text: 'Client loved the EdTech case studies. Full price accepted.', author: jordan._id, createdAt: subDays(now, 15) }],
    },
    {
      clientName: 'Fiona Grant', company: 'MediScan Ltd.', contactEmail: 'fgrant@mediscan.com', contactPhone: '+1-555-0808', source: 'Cold Outreach',
      requirementSummary: 'Medical imaging analysis platform with ML-based diagnostic tools.',
      skillTags: ['Python', 'ML', 'React', 'AWS'], estimatedDealValue: 400000, assignedTo: alex._id, stage: 'Lost',
      lastActivityAt: subDays(now, 20),
      stageHistory: [{ stage: 'Lead', changedBy: alex._id, createdAt: subDays(now, 45) }, { stage: 'Lost', changedBy: alex._id, createdAt: subDays(now, 20) }],
      lostData: { reason: 'Pricing', closedAt: subDays(now, 20) },
      notes: [{ text: 'Budget cut by 40% late in negotiations. Could not match competitor pricing.', author: alex._id, createdAt: subDays(now, 20) }],
    },
    {
      clientName: 'Derek Foley', company: 'AutoDrive Systems', contactEmail: 'dfoley@autodrive.io', contactPhone: '+1-555-0909', source: 'LinkedIn',
      requirementSummary: 'Fleet management dashboard with GPS and telematics integration.',
      skillTags: ['React', 'Node.js', 'IoT', 'Maps API'], estimatedDealValue: 130000, assignedTo: jordan._id, stage: 'Lost',
      lastActivityAt: subDays(now, 25),
      stageHistory: [{ stage: 'Lead', changedBy: jordan._id, createdAt: subDays(now, 35) }, { stage: 'Lost', changedBy: jordan._id, createdAt: subDays(now, 25) }],
      lostData: { reason: 'Skill Mismatch', closedAt: subDays(now, 25) },
      notes: [{ text: 'They needed embedded C++ experience for hardware integration which we lack.', author: jordan._id, createdAt: subDays(now, 25) }],
    },
    {
      clientName: 'Yuki Yamamoto', company: 'GameVault Studios', contactEmail: 'yuki@gamevault.gg', contactPhone: '+1-555-1010', source: 'Inbound',
      requirementSummary: 'Backend infrastructure for a multiplayer game with 100k+ concurrent users.',
      skillTags: ['Node.js', 'AWS', 'Redis', 'WebSocket'], estimatedDealValue: 280000, assignedTo: alex._id, stage: 'Lost',
      lastActivityAt: subDays(now, 18),
      stageHistory: [{ stage: 'Lead', changedBy: alex._id, createdAt: subDays(now, 30) }, { stage: 'Lost', changedBy: alex._id, createdAt: subDays(now, 18) }],
      lostData: { reason: 'Lost to Competition', closedAt: subDays(now, 18) },
      notes: [{ text: 'Went with a specialized gaming infrastructure provider. Out of our niche.', author: alex._id, createdAt: subDays(now, 18) }],
    },
  ]);

  console.log(`Created ${leads.length} leads`);
  console.log('\n✅ Seed complete!\n');
  console.log('Demo credentials:');
  console.log('  Sales: sales@dealflowiq.com / password123');
  console.log('  Developer: dev@dealflowiq.com / password123');

  await mongoose.disconnect();
}

seed().catch((err: Error) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
