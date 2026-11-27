// One-time seed: inserts a few threaded discussions so the forum is demonstrable.
// We can run this with node seed_discussions.js
const { db, setupDiscussions, createDiscussion, createReply } = require('./sq-db');

// Drop any stale table and start fresh with the corrected one
db.exec('DROP TABLE IF EXISTS discussions;');
setupDiscussions();

const books = {
  'The Hunger Games': '2767052-the-hunger-games',
  'Harry Potter': '2.Harry_Potter_and_the_Order_of_the_Phoenix',
};

const users = {
  otheruser123: '5d539f3c-32fe-44c0-98fd-1e35b5a5116b',
  testuser123: 'fd0f892b-6f8b-4a7d-83b1-cdc3c54c1f1b',
};

function uid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Create top-level discussions first; store their ids for replies to reference
const created = {};

function addTopLevel(bookKey, authorKey, title, body) {
  const id = uid();
  createDiscussion(id, books[bookKey], users[authorKey], null, title, body);
  created[id] = { id, book: bookKey, author: authorKey, title, body };
  return id;
}

// 1. Hunger Games discussion
const dHunger1 = addTopLevel('The Hunger Games', 'chris',
  'Why is this book categorized as dystopian rather than YA?',
  'I keep seeing it in both places. What makes the world of Panem dystopian?');

// 2. HP discussion
const dHP = addTopLevel('Harry Potter', 'testuser123',
  'What did you think of the Dementor scenes?',
  'They still give me chills. Which scene hit you the hardest?');

// 3. Hunger Games discussion (nested reply - top level)
const dHunger2 = addTopLevel('The Hunger Games', 'chris',
  'Dystopian read',
  'Definitely the best kind of dystopian.');

// Reply to dHunger1
const r1 = uid();
createReply(r1, '2767052-the-hunger-games', users.testuser123, dHunger1,
  'The district system and Capitol hierarchy make it clearly dystopian.',
  'Why is this book categorized as dystopian rather than YA?');

// Reply to r1 (nested)
const r2 = uid();
createReply(r2, '2767052-the-hunger-games', users.otheruser123, r1,
  'Agreed. The "games" themselves are a dystopian tool of control.',
  'Re: Why is this book categorized as dystopian rather than YA?');

// Reply to dHP
const r3 = uid();
createReply(r3, '2.Harry_Potter_and_the_Order_of_the_Phoenix', users.otheruser123, dHP,
  'The patronus scene at the end is genuinely moving.',
  'What did you think of the Dementor scenes?');

console.log('=== Seeded discussions ===');
for (const d of Object.values(created)) {
  console.log(`- ${d.id} | ${d.author}: ${d.title}`);
}
const count = db.prepare('SELECT COUNT(*) c FROM discussions').get();
console.log(`Total discussions in DB: ${count.c}`);
console.log('Done.');
