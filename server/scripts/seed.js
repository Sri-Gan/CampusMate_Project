import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Note from '../src/models/Note.js';

const demoEmail = 'demo@college.edu';
const demoPassword = 'CampusMate@123';

const sampleNotes = [
  {
    title: 'Digital Signal Processing — Sampling',
    subject: 'Digital Signal Processing',
    tags: ['sampling', 'nyquist', 'signals'],
    color: 'violet',
    content: `Sampling converts a continuous-time signal into a discrete-time sequence by measuring its amplitude at uniform time intervals. The sampling period is Ts seconds and the sampling frequency is fs = 1/Ts hertz.\n\nThe Nyquist sampling theorem states that a band-limited signal with maximum frequency fm can be reconstructed perfectly if the sampling frequency is greater than twice the maximum frequency. Therefore, fs > 2fm. The Nyquist rate is 2fm.\n\nIf the sampling frequency is too low, spectral copies overlap and aliasing occurs. An anti-aliasing low-pass filter is used before sampling to limit the input bandwidth. In ideal reconstruction, a sinc interpolation function is used to recover the original signal.\n\nImportant terms: sampling frequency is measured in hertz, sampling period in seconds, and angular sampling frequency in radians per sample.`
  },
  {
    title: 'Computer Networks — OSI Model',
    subject: 'Computer Networks',
    tags: ['osi', 'layers', 'networking'],
    color: 'blue',
    content: `The OSI reference model divides network communication into seven layers. The physical layer transmits raw bits over a communication medium. The data link layer provides framing, physical addressing, and error detection.\n\nThe network layer handles logical addressing and routing of packets between networks. The transport layer provides end-to-end delivery and may provide reliability, flow control, and error recovery. TCP is connection-oriented, while UDP is connectionless.\n\nThe session layer establishes, manages, and terminates communication sessions. The presentation layer handles data representation, translation, compression, and encryption. The application layer provides network services to user applications, such as web and email protocols.\n\nA useful memory order from bottom to top is Physical, Data Link, Network, Transport, Session, Presentation, and Application.`
  },
  {
    title: 'Database Management Systems — Normalization',
    subject: 'DBMS',
    tags: ['database', 'normalization', 'sql'],
    color: 'mint',
    content: `Normalization is the process of organizing relational database tables to reduce redundancy and avoid insertion, update, and deletion anomalies. A functional dependency X -> Y means that the value of attribute set X uniquely determines attribute set Y.\n\nA relation is in First Normal Form (1NF) when each attribute contains atomic values and there are no repeating groups. Second Normal Form (2NF) requires 1NF and no partial dependency of a non-prime attribute on a proper subset of any candidate key.\n\nThird Normal Form (3NF) requires 2NF and no transitive dependency of non-prime attributes on candidate keys. Boyce-Codd Normal Form (BCNF) requires every determinant to be a superkey.\n\nNormalization improves consistency, but excessive decomposition can make queries require more joins. Decomposition should ideally be lossless and preserve important dependencies.`
  },
  {
    title: 'Operating Systems — Process Scheduling',
    subject: 'Operating Systems',
    tags: ['process', 'cpu scheduling', 'algorithms'],
    color: 'amber',
    content: `CPU scheduling selects a process from the ready queue and allocates the CPU to it. The scheduler aims to improve CPU utilization and throughput while reducing waiting time, turnaround time, and response time.\n\nFirst Come First Served (FCFS) is non-preemptive and executes processes in arrival order. Shortest Job First (SJF) selects the process with the smallest CPU burst and gives the minimum average waiting time when burst lengths are known. Round Robin assigns each process a fixed time quantum and is commonly used in time-sharing systems.\n\nPriority scheduling selects the highest-priority process. Starvation can occur when low-priority processes wait indefinitely; aging gradually increases the priority of waiting processes.\n\nTurnaround time = completion time - arrival time. Waiting time = turnaround time - total CPU burst time. Response time = first CPU start time - arrival time.`
  },
  {
    title: 'College Admission — General Checklist',
    subject: 'College Guidance',
    tags: ['admission', 'application', 'documents'],
    color: 'rose',
    content: `A college application process commonly includes checking the programme eligibility criteria, reading the official admission notice, completing the application form, and submitting the required documents.\n\nInstitutions may request previous academic mark sheets, a transfer or school-leaving certificate, identity proof, passport-size photographs, and other programme-specific documents. The exact list depends on the institution, course, applicant category, and admission route.\n\nApplicants should verify application dates, entrance examination requirements, counselling steps, fee details, and document formats using the official institution admission portal or admissions office. Do not rely on an unofficial checklist for final requirements. This note intentionally does not contain institution-specific dates, fees, or eligibility rules.`
  }
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env before seeding.');
  await mongoose.connect(process.env.MONGODB_URI);
  let user = await User.findOne({ email: demoEmail });
  const passwordHash = await bcrypt.hash(demoPassword, 12);
  if (!user) user = await User.create({ name: 'Demo Student', email: demoEmail, password: passwordHash });
  else {
    user.name = 'Demo Student';
    user.password = passwordHash;
    await user.save();
  }

  await Note.deleteMany({ userId: user._id });
  await Note.insertMany(sampleNotes.map((note) => ({ ...note, userId: user._id })));
  console.log('Demo data created successfully.');
  console.log(`Email: ${demoEmail}`);
  console.log(`Password: ${demoPassword}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
