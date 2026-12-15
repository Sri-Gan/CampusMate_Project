const STOP_WORDS = new Set([
  'a', 'about', 'after', 'all', 'also', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'between', 'but', 'by', 'can', 'could',
  'did', 'do', 'does', 'for', 'from', 'had', 'has', 'have', 'he', 'her', 'here', 'his',
  'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'just', 'may', 'me', 'more', 'most',
  'my', 'no', 'not', 'of', 'on', 'or', 'our', 'out', 'she', 'should', 'so', 'some', 'such',
  'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this', 'those',
  'to', 'too', 'up', 'us', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'who',
  'why', 'will', 'with', 'would', 'you', 'your'
]);

export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .match(/[a-z0-9][a-z0-9+#.-]*/g)
    ?.filter((word) => word.length > 1 && !STOP_WORDS.has(word)) ?? [];
}

function splitSentences(text = '') {
  return String(text)
    .replace(/\r/g, '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 24);
}

function sentenceScore(sentence, frequencies, index, total) {
  const words = tokenize(sentence);
  if (!words.length) return 0;
  const termScore = words.reduce((sum, word) => sum + (frequencies.get(word) ?? 0), 0) / Math.sqrt(words.length);
  const positionBonus = Math.max(0, 1 - index / Math.max(total, 1)) * 0.18;
  return termScore + positionBonus;
}

export function extractiveSummary(text, maxSentences = 4) {
  const sentences = splitSentences(text);
  if (!sentences.length) return String(text ?? '').trim().slice(0, 700);
  if (sentences.length <= maxSentences) return sentences.join(' ');

  const frequencies = new Map();
  tokenize(text).forEach((word) => frequencies.set(word, (frequencies.get(word) ?? 0) + 1));
  const ranked = sentences
    .map((sentence, index) => ({ sentence, index, score: sentenceScore(sentence, frequencies, index, sentences.length) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index);

  return ranked.map((item) => item.sentence).join(' ');
}

export function findRelevantNotes(notes, query, limit = 4) {
  const queryWords = [...new Set(tokenize(query))];
  if (!queryWords.length) return [...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, limit);

  return notes
    .map((note) => {
      const title = String(note.title ?? '').toLowerCase();
      const subject = String(note.subject ?? '').toLowerCase();
      const tags = (note.tags ?? []).join(' ').toLowerCase();
      const content = String(note.content ?? '').toLowerCase();
      let score = 0;
      for (const word of queryWords) {
        if (title.includes(word)) score += 5;
        if (subject.includes(word)) score += 3;
        if (tags.includes(word)) score += 3;
        const matches = content.match(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'));
        score += Math.min(matches?.length ?? 0, 5);
      }
      return { note, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || new Date(b.note.updatedAt) - new Date(a.note.updatedAt))
    .slice(0, limit)
    .map((item) => item.note);
}

export function isNotesOverviewRequest(question = '') {
  const text = String(question).toLowerCase();
  const asksForOverview = /\b(?:important|key|main|summary|summari[sz]e|overview|highlight|explain)\b/.test(text);
  return asksForOverview && /\bnotes\b/.test(text);
}

export function offlineConversationalAnswer(question = '') {
  const text = String(question).toLowerCase().trim().replace(/[?.!]+$/g, '');

  if (/^(?:hi|hello|hey|hiya|good morning|good afternoon|good evening)\b/.test(text)) {
    return 'Hey! What subject or task are you working on today?';
  }
  if (/\b(?:what(?:'s| is)|who is)\s+(?:your|ur)\s+name\b/.test(text) || /\bwho are you\b/.test(text)) {
    return 'I’m CampusMate, your study assistant. I can help you review your saved notes, explain study topics, summarise material, and support revision.';
  }
  if (/\bwhat can you do\b|\bhow can you help\b|^help$/.test(text)) {
    return 'I can summarise your saved notes, find notes by topic, pull out key points for revision, and answer basic questions. In offline mode, academic answers are grounded in your saved notes; Gemini can provide more flexible explanations when configured.';
  }
  if (/^(?:thanks|thank you|thx|thank u)(?: so much)?$/.test(text)) {
    return 'You’re welcome! Keep going — what would you like to study next?';
  }
  if (/^(?:bye|goodbye|see you|see ya)$/.test(text)) {
    return 'See you next time. Good luck with your studies!';
  }
  return null;
}

export function offlineAnswer(question, notes = []) {
  const conversationalAnswer = offlineConversationalAnswer(question);
  if (conversationalAnswer) return conversationalAnswer;

  if (isNotesOverviewRequest(question)) {
    if (!notes.length) {
      return 'I could not find any saved notes to review yet. Add or import your study notes in the Notes Hub, then ask me to explain the important points again.';
    }

    const selectedNotes = [...notes].slice(0, 8);
    const sections = selectedNotes.map((note) => {
      const summary = extractiveSummary(note.content, 2);
      return `${note.title}${note.subject ? ` (${note.subject})` : ''}\n${summary || 'This note does not contain enough text to summarise.'}`;
    });
    return `Here are the key points I could extract from your ${selectedNotes.length} saved note${selectedNotes.length === 1 ? '' : 's'}:\n\n${sections.join('\n\n')}\n\nThis is an offline, extractive overview based on your saved notes. It selects important sentences; it does not generate new explanations.`;
  }

  const relevant = findRelevantNotes(notes, question, 3);
  if (!relevant.length) {
    if (/admission|application|eligibility|enrol|enroll|counselling|counseling|admission document/.test(String(question).toLowerCase())) {
      return 'For a general college application, institutions may ask for items such as previous academic mark sheets, a transfer or school-leaving certificate, identity proof, passport-size photographs, and the completed application form. The exact documents, eligibility rules, deadlines, and fees vary by institution and programme. Check the official admission notice or contact the admissions office for confirmed requirements. I do not have institution-specific admission data in your notes, so I cannot verify those details.';
    }
    return 'I could not find a useful match in your saved notes. Try different keywords, or add notes on this topic first. I am in offline mode, so I will not invent college-specific dates, fees, or policies.';
  }

  const queryWords = [...new Set(tokenize(question))];
  const evidence = relevant.flatMap((note) => {
    const sentences = splitSentences(note.content);
    return sentences.map((sentence, index) => {
      const lower = sentence.toLowerCase();
      const score = queryWords.reduce((total, word) => total + (lower.includes(word) ? 1 : 0), 0);
      return { sentence, score, index, title: note.title };
    });
  });
  const useful = evidence
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 4);
  const selected = useful.length ? useful : evidence.slice(0, 3);
  if (!selected.length) {
    return `I found a related note titled "${relevant[0].title}", but it is too short for me to extract a useful answer. Open the note to review it directly.`;
  }
  const bullets = [...new Set(selected.map((item) => item.sentence))].map((sentence) => `• ${sentence}`);
  return `I found these relevant points in your saved notes:\n\n${bullets.join('\n\n')}\n\nThis is an extractive answer from your notes (offline mode), not a newly generated explanation.`;
}

export function normalizeTags(input) {
  const values = Array.isArray(input) ? input : String(input ?? '').split(',');
  return [...new Set(values.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))].slice(0, 8);
}
