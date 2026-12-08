export type ReviewLanguage = "English" | "Hindi" | "Hinglish";
export type ReviewQuestion = {
  id: string;
  text: string;
  required: boolean;
  answer_type: "rating" | "choice" | "text";
  options: string[];
};
export type ReviewAnswer = { questionId: string; value: string };

type Tone = "excellent" | "good" | "average" | "poor";
type Topic = "food" | "staff" | "service" | "cleanliness" | "atmosphere" | "value" | "wait time" | "equipment" | "facilities" | "products" | "location" | "booking" | "care" | "work";
type RatingLine = { text: string; tone: Tone | null };

const topicRules: Array<{ match: RegExp; topic: Topic }> = [
  { match: /food|meal|dish|taste|flavou?r|menu|drink|coffee|momos?/i, topic: "food" },
  { match: /staff|team|employee|waiter|server|trainer|coach|doctor/i, topic: "staff" },
  { match: /service|hospitality|support/i, topic: "service" },
  { match: /clean|hygiene|sanitation/i, topic: "cleanliness" },
  { match: /ambience|ambiance|atmosphere|environment|decor|seating/i, topic: "atmosphere" },
  { match: /price|pricing|cost|value|afford|fee|bill/i, topic: "value" },
  { match: /wait|speed|delivery time/i, topic: "wait time" },
  { match: /equipment|machine|treadmill|weight|gym gear/i, topic: "equipment" },
  { match: /facility|facilities|amenit|pool|court/i, topic: "facilities" },
  { match: /product|item|selection|stock|range/i, topic: "products" },
  { match: /location|parking|access/i, topic: "location" },
  { match: /appointment|booking|reservation|schedule/i, topic: "booking" },
  { match: /care|treatment|consultation|diagnosis/i, topic: "care" },
  { match: /repair|workmanship|maintenance|installation/i, topic: "work" },
];

// These are adjectives and short descriptive phrases that fit the same sentence patterns.
const toneWords: Record<Tone, string[]> = {
  excellent: ["excellent", "fantastic", "wonderful", "outstanding", "delightful", "impressive", "exceptional", "brilliant", "superb", "memorable", "terrific", "lovely", "incredible", "remarkable", "first-rate", "thoroughly enjoyable", "phenomenal", "extraordinary", "first-class", "splendid", "marvellous", "truly enjoyable", "remarkably good", "superb in every way", "exceptionally enjoyable", "deeply enjoyable", "genuinely special", "absolutely lovely", "refreshingly good", "better than expected", "hard to fault", "top-notch", "delightfully smooth", "very rewarding", "highly enjoyable", "warm and memorable", "impressive from start to finish", "exceptionally pleasant"],
  good: ["good", "pleasant", "enjoyable", "really nice", "solid", "positive", "satisfying", "worthwhile", "welcoming", "smooth", "refreshing", "reassuring", "comfortable", "easy", "cheerful", "reliable", "rewarding", "quite enjoyable", "charming", "agreeable", "pleasing", "relaxing", "convenient", "commendable", "pretty enjoyable", "easygoing", "quite pleasant", "well handled", "warm", "better than expected", "comfortably enjoyable", "pleasant from start to finish", "genuinely nice", "memorable in a good way", "simple and enjoyable", "thoughtfully done"],
  average: ["okay", "decent", "ordinary", "average", "fine", "unremarkable", "fair", "acceptable", "fairly routine", "mixed", "middle of the road", "pretty standard", "uneventful", "so-so", "moderate", "passable", "mediocre", "unexceptional", "fairly typical", "somewhat ordinary", "uneven", "unremarkable overall", "fairly average", "neither good nor bad", "nothing special", "rather standard", "fine overall", "just as expected", "not especially memorable", "somewhat inconsistent", "somewhat forgettable", "decent enough", "fairly unremarkable", "ordinary in most ways", "pleasant in parts", "okay overall", "fairly typical"],
  poor: ["disappointing", "poor", "underwhelming", "frustrating", "unsatisfactory", "unpleasant", "mediocre", "discouraging", "subpar", "rough", "unenjoyable", "difficult", "unsatisfying", "rather disappointing", "dissatisfying", "disheartening", "lacklustre", "unimpressive", "uncomfortable", "below par", "regrettable", "far from ideal", "rather poor", "unappealing", "unfortunate", "dismal", "unsatisfactory overall", "frustrating overall", "not very enjoyable", "less than satisfying", "not what I had hoped for", "not worth repeating", "hard to enjoy", "quite disappointing", "poorly handled", "more stressful than pleasant", "well below expectations", "unwelcome"],
};

const topicWords: Record<Topic, Record<Tone, string[]>> = {
  food: {
    excellent: ["delicious", "full of flavour", "rich and satisfying", "beautifully prepared", "fresh and tasty", "excellent", "so enjoyable", "memorable", "perfectly seasoned", "exceptional", "wonderful", "a joy to eat", "mouth-watering", "tender", "perfectly cooked", "well seasoned", "freshly made", "balanced", "rich", "absolutely delicious", "beautifully flavoured", "really impressive", "fragrant and delicious", "freshly prepared", "packed with flavour", "comforting and satisfying", "thoughtfully seasoned", "beautifully cooked", "tender and flavourful", "light but satisfying", "full of fresh ingredients", "rich without being heavy", "nicely balanced", "deliciously spiced", "fresh and well cooked", "a real treat", "perfectly balanced", "made with care", "especially tasty", "very well prepared"],
    good: ["tasty", "really nice", "fresh", "enjoyable", "well prepared", "flavourful", "satisfying", "comforting", "nicely cooked", "very enjoyable", "nicely seasoned", "generous", "pleasant", "quite tasty", "light and fresh", "well cooked", "full of taste", "good quality", "comfortably filling", "nicely presented", "freshly made", "pleasantly seasoned", "simple and tasty", "quite satisfying", "soft and flavourful", "good and fresh", "easy to enjoy", "well balanced", "nicely flavoured", "filling without being heavy", "warm and comforting", "quite delicious", "prepared well", "tender and tasty", "a good portion", "fresh and enjoyable", "better than average", "solidly prepared", "tasty and filling"],
    average: ["decent", "okay", "fairly ordinary", "fine", "nothing special", "a little underwhelming", "about what I expected", "a bit bland", "somewhat plain", "inconsistent", "average in taste", "not particularly memorable", "slightly overcooked", "a little too rich", "fairly standard", "passable", "fairly mild", "a little uneven", "not very distinctive", "moderately enjoyable", "quite basic", "a bit under-seasoned", "ordinary in flavour", "fine but simple", "neither bad nor exciting", "not especially fresh", "fairly predictable", "decent but unremarkable", "a little too salty", "average overall", "somewhat overcooked", "plain but filling", "okay for the price", "not quite to my taste", "fairly forgettable", "adequate", "a touch bland", "nothing to complain about", "slightly disappointing"],
    poor: ["disappointing", "not very good", "poor", "bland", "lacking in flavour", "not what I hoped for", "hard to enjoy", "overcooked", "undercooked", "too salty", "too oily", "cold", "stale", "greasy", "poorly seasoned", "not fresh", "unpleasant", "tasteless", "very disappointing", "overly greasy", "quite bland", "poorly cooked", "far too salty", "dry and tough", "soggy", "rather tasteless", "not properly heated", "short on flavour", "heavy and oily", "unevenly cooked", "a little stale", "not enjoyable", "poorly prepared", "too rich and oily", "lacking freshness", "quite disappointing", "hard to finish", "not worth the wait", "underwhelming in taste"],
  },
  staff: {
    excellent: ["friendly", "attentive", "very helpful", "warm and welcoming", "thoughtful", "patient", "genuinely kind", "easy to talk to", "excellent", "accommodating", "professional", "knowledgeable", "courteous", "considerate", "kind-hearted", "engaging", "responsive", "wonderful", "exceptionally welcoming", "genuinely attentive", "quick to help", "calm and patient", "warm and professional", "thoughtful throughout", "pleasant to speak with", "well informed", "respectful and kind", "cheerful and approachable", "understanding", "supportive from the start", "careful and considerate", "happy to answer questions"],
    good: ["helpful", "friendly", "pleasant", "polite", "welcoming", "easy to deal with", "patient", "courteous", "approachable", "attentive", "professional", "warm", "responsive", "respectful", "cheerful", "kind", "supportive", "easy to speak with", "pleasant to interact with", "prompt to help", "calm and polite", "well informed", "thoughtful", "understanding", "courteous throughout", "friendly and professional", "patient with questions", "kind and helpful"],
    average: ["fine", "okay", "fairly ordinary", "polite enough", "a little detached", "neither especially warm nor rude", "businesslike", "somewhat reserved", "not especially engaging", "a bit rushed", "adequate", "standard"],
    poor: ["inattentive", "unhelpful", "not very welcoming", "dismissive", "hard to approach", "rushed", "disappointing", "unfriendly", "impolite", "unprofessional", "indifferent", "uncaring", "unresponsive", "abrupt", "discourteous"],
  },
  service: {
    excellent: ["smooth", "attentive", "really well handled", "quick and thoughtful", "excellent", "easy from start to finish", "warm", "efficient", "seamless", "prompt", "well organised", "careful", "accommodating", "impressively quick", "exceptional", "straightforward", "hassle-free", "remarkably smooth", "clear and efficient", "handled with care", "quick without feeling rushed", "well coordinated", "thoughtful throughout", "easy and stress-free", "prompt and courteous", "consistent at every step", "reassuringly straightforward", "smoothly managed", "attentive to detail", "efficiently organised", "easy to navigate"],
    good: ["pleasant", "efficient", "quick", "helpful", "well handled", "smooth", "easy", "reliable", "prompt", "straightforward", "organised", "considerate", "responsive", "timely", "professional", "consistent", "convenient", "well coordinated", "clear", "nicely managed", "easy to follow", "reasonably quick", "courteous", "dependable", "well organised", "comfortable", "simple and efficient", "pleasantly smooth", "prompt and helpful"],
    average: ["okay", "a little slow", "fairly ordinary", "fine", "uneven", "not especially memorable", "somewhat inconsistent", "adequate", "average", "unremarkable", "a bit disorganised", "slower than expected"],
    poor: ["slow", "disappointing", "disorganised", "frustrating", "below par", "hard to follow", "not very helpful", "inconsistent", "confusing", "unresponsive", "careless", "poorly managed", "unprofessional", "inefficient", "unreliable"],
  },
  cleanliness: {
    excellent: ["spotless", "very clean", "immaculate", "fresh and tidy", "beautifully kept", "well looked after", "pristine", "sparkling", "hygienic", "orderly", "exceptionally clean", "well cared for", "carefully maintained", "fresh throughout", "neatly arranged", "exceptionally tidy", "in pristine condition", "clean and inviting", "thoughtfully looked after", "bright and spotless"],
    good: ["clean", "tidy", "well kept", "neat", "fresh", "well maintained", "orderly", "hygienic", "well cared for", "presentable", "pleasantly clean", "kept in good condition", "clean and comfortable", "neatly maintained", "fresh and orderly", "generally tidy", "well looked after", "pleasantly presented", "clean throughout"],
    average: ["okay", "could be cleaner", "fine", "a little untidy", "fairly ordinary", "acceptable", "somewhat cluttered", "not spotless", "slightly dusty", "average"],
    poor: ["unclean", "messy", "in need of attention", "not well maintained", "disappointing", "dirty", "neglected", "untidy", "dusty", "unhygienic", "poorly kept", "grimy"],
  },
  atmosphere: {
    excellent: ["welcoming", "comfortable", "lovely", "relaxed", "warm", "full of character", "inviting", "cheerful", "lively", "cozy", "vibrant", "stylish", "calming", "beautifully designed", "bright", "charming", "spacious", "intimate", "bright and cheerful", "thoughtfully designed", "easy to settle into", "peaceful and inviting", "beautifully arranged", "relaxed and comfortable", "pleasantly lively", "calm and welcoming", "roomy and bright", "full of warmth", "tastefully decorated"],
    good: ["pleasant", "comfortable", "nice", "relaxed", "welcoming", "calm", "peaceful", "cozy", "lively", "bright", "friendly", "inviting", "quiet", "pleasantly decorated", "airy", "tasteful", "easygoing", "nicely arranged", "comfortable to spend time in", "light and airy", "relaxed and friendly", "calm and pleasant", "warm", "well laid out", "bright and comfortable", "pleasantly peaceful", "simple and welcoming"],
    average: ["ordinary", "fine", "okay", "fairly plain", "nothing special", "a little quiet", "basic", "somewhat dated", "unremarkable", "a bit cramped", "average", "fairly simple"],
    poor: ["uncomfortable", "not very welcoming", "noisy", "tired", "unpleasant", "not to my taste", "cramped", "stuffy", "dated", "poorly lit", "chaotic", "too loud", "uninviting"],
  },
  value: {
    excellent: ["excellent", "great", "very fair", "well worth the price", "good", "reasonable", "exceptional", "fantastic", "very good", "worth every penny", "fairly priced", "great value", "excellent value", "very reasonable", "worth the spend", "priced fairly for the quality", "a very good deal", "great for what you get", "remarkably good value", "fairly priced overall"],
    good: ["fair", "reasonable", "good", "worthwhile", "about right", "decent", "fairly priced", "good value", "affordable", "worth the cost", "not too expensive", "fair for the quality", "quite reasonable", "priced well", "good for what you get", "decent value", "not overly costly", "a sensible price", "reasonably affordable"],
    average: ["about average", "a little high", "okay", "fair", "not especially good", "ordinary", "somewhat expensive", "acceptable", "average for the area", "a bit pricey"],
    poor: ["poor", "not worth the price", "unsatisfactory", "overpriced", "hard to justify", "too costly", "unreasonable", "expensive for what you get", "poor value", "far too pricey"],
  },
  "wait time": {
    excellent: ["short", "quick", "surprisingly brief", "well managed", "barely noticeable", "minimal", "very reasonable", "quick-moving", "almost no wait", "over before I knew it", "shorter than expected", "moving along smoothly", "very little waiting", "kept to a minimum", "handled efficiently"],
    good: ["reasonable", "not too long", "quick", "fine", "well managed", "manageable", "fairly short", "acceptable", "not much of a wait", "moving at a good pace", "short enough", "fairly quick", "not a problem", "kept moving", "reasonable for the time of day"],
    average: ["about average", "a little long", "manageable", "okay", "nothing unusual", "moderate", "fairly typical", "not too bad", "slower than ideal"],
    poor: ["too long", "frustrating", "hard to ignore", "much longer than expected", "disappointing", "lengthy", "excessive", "unreasonable", "very slow", "tiresome"],
  },
  equipment: {
    excellent: ["well maintained", "in great shape", "reliable", "excellent", "modern", "easy to use", "top quality", "in excellent condition", "advanced", "sturdy", "very clean", "well equipped", "smooth to operate", "carefully maintained", "comfortable to use", "in excellent working order", "modern and dependable", "thoughtfully arranged", "impressively well kept"],
    good: ["reliable", "in good condition", "good", "well kept", "easy to use", "solid", "dependable", "decent", "properly maintained", "functional", "modern enough", "working well", "comfortable to use", "neatly arranged", "kept in good shape", "easy to operate", "generally well maintained", "useful and reliable"],
    average: ["adequate", "could use updating", "fairly ordinary", "fine", "a little worn", "limited", "basic", "somewhat dated", "functional but plain", "average"],
    poor: ["worn", "in need of attention", "unreliable", "disappointing", "outdated", "not working well", "faulty", "poorly maintained", "old", "damaged", "inconsistent", "substandard"],
  },
  facilities: {
    excellent: ["well kept", "excellent", "very comfortable", "spacious", "modern", "impressive", "beautiful", "convenient", "well equipped", "clean", "easy to use", "well maintained", "thoughtfully laid out", "bright and spacious", "easy to navigate", "comfortable throughout", "exceptionally well kept", "clean and accessible", "in excellent condition"],
    good: ["comfortable", "good", "pleasant", "well maintained", "spacious", "convenient", "adequate", "easy to access", "clean", "well equipped", "functional", "easy to move around", "kept in good condition", "pleasant to use", "quite spacious", "well laid out", "clean and comfortable", "generally convenient"],
    average: ["adequate", "ordinary", "fine", "a little dated", "nothing special", "basic", "somewhat limited", "average", "could be improved", "functional"],
    poor: ["in need of attention", "disappointing", "not very comfortable", "poorly maintained", "limited", "cramped", "uncomfortable", "outdated", "unclean", "hard to access", "inconvenient"],
  },
  products: {
    excellent: ["high quality", "well made", "excellent", "easy to find", "impressive", "reliable", "well presented", "beautifully finished", "durable", "attractive", "carefully made", "great quality", "wide-ranging", "carefully selected", "excellent quality", "neatly displayed", "a pleasure to browse", "well stocked", "impressively varied", "fresh and appealing"],
    good: ["good quality", "nice", "reliable", "well made", "good", "easy to find", "durable", "attractive", "useful", "varied", "well presented", "decent quality", "nicely displayed", "fairly well stocked", "a good selection", "easy to browse", "solid quality", "pleasantly presented", "useful and practical"],
    average: ["okay", "limited", "fairly ordinary", "fine", "a little overpriced", "basic", "average quality", "not very varied", "standard", "somewhat inconsistent"],
    poor: ["disappointing", "limited", "poor quality", "hard to find", "not to my taste", "not well made", "unreliable", "damaged", "poorly presented", "overpriced", "not as described"],
  },
  location: {
    excellent: ["convenient", "easy to reach", "ideal", "well located", "easy to find", "simple to get to", "very accessible", "easy to navigate to", "perfectly placed", "close to where I needed to be", "easy to get around", "in a handy spot"],
    good: ["convenient", "easy to reach", "good", "easy to find", "well located", "accessible", "straightforward to get to", "fairly central", "not far out of the way", "easy to reach by car", "in a useful location", "simple to find"],
    average: ["okay", "a little out of the way", "fairly ordinary", "not hard to find", "a bit difficult to reach", "average for the area", "not especially convenient", "somewhat tucked away", "fine once you find it", "neither central nor remote"],
    poor: ["inconvenient", "hard to reach", "difficult to find", "frustrating", "poorly located", "not easy to get to", "awkward to reach", "too far out of the way", "poorly connected", "hard to navigate to", "not very accessible"],
  },
  booking: {
    excellent: ["simple", "smooth", "easy to arrange", "well organised", "straightforward", "quick to set up", "clear and convenient", "effortless", "easy to book", "well coordinated", "simple from the start", "very easy to manage"],
    good: ["easy", "straightforward", "smooth", "well organised", "good", "simple to arrange", "clear", "convenient", "easy to book", "fairly quick", "well managed", "easy to follow"],
    average: ["okay", "a little confusing", "fairly ordinary", "fine", "not especially smooth", "somewhat time-consuming", "a bit unclear", "ordinary", "manageable", "not too difficult"],
    poor: ["confusing", "difficult", "disorganised", "frustrating", "hard to arrange", "unclear", "slow to organise", "unnecessarily complicated", "difficult to book", "poorly coordinated", "hard to manage"],
  },
  care: {
    excellent: ["thoughtful", "thorough", "reassuring", "kind", "attentive", "excellent", "compassionate", "carefully explained", "gentle and reassuring", "very attentive", "clear and considerate", "comforting", "patient and thorough", "personal and thoughtful", "handled with real care"],
    good: ["helpful", "kind", "thorough", "reassuring", "good", "attentive", "patient", "clear", "considerate", "well explained", "supportive", "professional", "gentle", "caring", "easy to discuss"],
    average: ["okay", "fine", "fairly routine", "a little rushed", "ordinary", "somewhat brief", "not especially personal", "adequate", "fairly standard", "a bit unclear", "rather matter-of-fact"],
    poor: ["rushed", "disappointing", "not very reassuring", "hard to follow", "unhelpful", "unclear", "impersonal", "not especially attentive", "poorly explained", "difficult to discuss", "careless", "lacking compassion"],
  },
  work: {
    excellent: ["careful", "neat", "well finished", "impressive", "excellent", "thorough", "precise", "skillfully completed", "cleanly finished", "professionally handled", "very well executed", "reliable and polished", "completed with care"],
    good: ["neat", "careful", "reliable", "well finished", "good", "solid", "competently done", "completed properly", "cleanly handled", "dependable", "nicely finished", "well executed", "professionally done"],
    average: ["adequate", "fine", "fairly ordinary", "a little rough", "acceptable", "somewhat uneven", "basic", "functional", "not especially polished", "completed as expected", "average in quality"],
    poor: ["untidy", "incomplete", "disappointing", "poorly finished", "not up to standard", "carelessly done", "rough around the edges", "poorly executed", "unreliable", "sloppy", "not completed properly", "below expectations"],
  },
};

const recentPhrases = new Map<string, string[]>();
const commonWords = new Set("the a an and or but to of for with in on at by from it was were is are i my this that as me".split(" "));

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pickFresh(items: string[], key: string): string {
  const recent = recentPhrases.get(key) ?? [];
  const candidates = items.filter((item) => !recent.includes(item));
  const chosen = pick(candidates.length ? candidates : items);
  recentPhrases.set(key, [...recent, chosen].slice(-8));
  return chosen;
}

function rememberWords(target: Set<string>, phrase: string): void {
  for (const word of phrase.toLowerCase().match(/[a-z']+/g) ?? []) {
    if (word.length > 2 && !commonWords.has(word)) target.add(word);
  }
}

function toneFor(value: string): Tone | null {
  switch (value.trim().toLowerCase()) {
    case "excellent": case "outstanding": case "exceptional": return "excellent";
    case "good": case "great": case "very good": return "good";
    case "average": case "okay": case "ok": case "fair": case "neutral": return "average";
    case "poor": case "bad": case "very poor": return "poor";
    default: return null;
  }
}

function topicFor(text: string): Topic | null {
  return topicRules.find(({ match }) => match.test(text))?.topic ?? null;
}

function focusFor(question: ReviewQuestion): string {
  const topic = topicFor(question.text);
  if (topic) return topic;
  const ignored = new Set("how what which when where why was were is are did do does you your the a an and of for to with in on at about rate tell me think feel overall experience".split(" "));
  return question.text.toLowerCase().replace(/[?!.,:;]/g, "").split(/\s+/).filter((word) => !ignored.has(word)).slice(0, 2).join(" ") || "visit";
}

function aOrAn(phrase: string): "a" | "an" {
  return /^[aeiou]/i.test(phrase) ? "an" : "a";
}

function makeMainLine(tone: Tone, usedWords: Set<string>): string {
  const adjectives = toneWords[tone];
  const freshAdjectives = adjectives.filter((word) => word.split(/\s+/).every((part) => !usedWords.has(part.toLowerCase())));
  const adjective = pickFresh(freshAdjectives.length ? freshAdjectives : adjectives, `main:${tone}`);
  rememberWords(usedWords, adjective);
  const article = aOrAn(adjective);
  const feelings: Record<Tone, string[]> = {
    excellent: ["genuinely delighted", "really impressed", "very happy", "thrilled", "energised", "more than pleased"],
    good: ["pleased", "happy with how it went", "glad I went", "in good spirits", "content", "glad I stopped by"],
    average: ["fairly neutral", "neither impressed nor disappointed", "just fine", "a little indifferent", "on the fence"],
    poor: ["disappointed", "frustrated", "let down", "unhappy", "dissatisfied", "wishing it had gone better"],
  };
  const feeling = pickFresh(feelings[tone], `feeling:${tone}`);
  rememberWords(usedWords, feeling);
  return pickFresh([
    `My visit was ${adjective}.`,
    `I had ${article} ${adjective} experience.`,
    `I came away feeling ${feeling}.`,
    `It turned out to be ${article} ${adjective} visit.`,
    `I left feeling ${feeling} about the visit.`,
  ], `main-structure:${tone}`);
}

function makeRatingLine(question: ReviewQuestion, value: string, usedWords: Set<string>): RatingLine {
  const tone = toneFor(value);
  const focus = topicFor(question.text);
  if (!tone || !focus) {
    const choice = value.trim().replace(/["\n\r]/g, "");
    return { text: `For ${focusFor(question)}, I chose ${choice}.`, tone };
  }

  const subject = focus === "value" ? "value for money" : focus === "wait time" ? "wait" : focus;
  const plural = ["staff", "facilities", "products"].includes(focus);
  const verb = plural ? "were" : "was";
  const pool = topicWords[focus][tone];
  const freshWords = pool.filter((word) => word.split(/\s+/).every((part) => !usedWords.has(part)));
  const descriptor = pickFresh(freshWords.length ? freshWords : pool, `detail:${focus}:${tone}`);
  rememberWords(usedWords, descriptor);

  const sentenceOptions = [
    `The ${subject} ${verb} ${descriptor}.`,
    `I found the ${subject} ${descriptor}.`,
    `I thought the ${subject} ${verb} ${descriptor}.`,
    `As for the ${subject}, ${plural ? "they were" : "it was"} ${descriptor}.`,
    `I was ${tone === "excellent" ? "impressed by" : tone === "good" ? "pleased with" : tone === "average" ? "fairly neutral about" : "disappointed by"} the ${subject}.`,
    ...(tone === "excellent" ? [`I loved the ${subject}.`, `The ${subject} ${plural ? "were" : "was"} a real highlight.`] : []),
    ...(tone === "good" ? [`I really liked the ${subject}.`, `The ${subject} made a good impression on me.`] : []),
    ...(tone === "average" ? [`I found the ${subject} okay.`, `The ${subject} ${plural ? "were" : "was"} fine, though ${plural ? "they" : "it"} didn't stand out.`] : []),
    ...(tone === "poor" ? [`The ${subject} let me down.`, `The ${subject} could have been better.`] : []),
  ];
  return { text: pickFresh(sentenceOptions, `detail-structure:${focus}:${tone}`), tone };
}

function joinRatingLines(lines: RatingLine[]): string[] {
  const result: string[] = [];
  for (let index = 0; index < lines.length; index += 2) {
    const first = lines[index];
    const second = lines[index + 1];
    if (!second) {
      result.push(first.text);
      continue;
    }
    const left = first.text.replace(/[.!?]+$/, "");
    const right = second.text.replace(/[.!?]+$/, "");
    const connector = first.tone && second.tone && first.tone !== second.tone ? ", while " : ", and ";
    const lowerRight = right.startsWith("I ") ? right : right[0].toLowerCase() + right.slice(1);
    result.push(`${left}${connector}${lowerRight}.`);
  }
  return result;
}

function cleanTextAnswer(value: string): string {
  const text = value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return "";
  const sentence = text[0].toUpperCase() + text.slice(1);
  return /[.!?]$/.test(sentence) ? sentence : `${sentence}.`;
}

function composeReview(questions: ReviewQuestion[], answers: ReviewAnswer[]): string {
  const answerById = new Map(answers.map((answer) => [answer.questionId, answer]));
  const mainQuestion = questions.find((question) => question.required && question.answer_type === "rating" && /overall|experience|visit/i.test(question.text));
  const mainAnswer = mainQuestion ? answerById.get(mainQuestion.id) : undefined;
  const writtenAnswers = answers.filter((answer) => questions.find((question) => question.id === answer.questionId)?.answer_type === "text");
  const writtenTopics = new Set(writtenAnswers.flatMap((answer) => {
    const question = questions.find((item) => item.id === answer.questionId);
    return question ? [topicFor(answer.value) ?? topicFor(question.text)].filter((topic): topic is Topic => Boolean(topic)) : [];
  }));
  const lines: string[] = [];
  const usedWords = new Set<string>();

  if (mainAnswer) {
    const mainTone = toneFor(mainAnswer.value);
    if (mainTone) lines.push(makeMainLine(mainTone, usedWords));
  }

  for (const answer of writtenAnswers) {
    const line = cleanTextAnswer(answer.value);
    if (line) lines.push(line);
  }

  const detailLines: RatingLine[] = [];
  for (const answer of answers) {
    if (answer === mainAnswer || answer.value.trim().toLowerCase() === "not applicable") continue;
    const question = questions.find((item) => item.id === answer.questionId);
    if (!question || question.answer_type === "text") continue;
    const topic = topicFor(question.text);
    if (topic && writtenTopics.has(topic)) continue;
    detailLines.push(makeRatingLine(question, answer.value, usedWords));
  }
  lines.push(...joinRatingLines(detailLines));

  return lines.join(" ").slice(0, 1200);
}

export function generateReviewDraftLocally(_name: string, _category: string, questions: ReviewQuestion[], answers: ReviewAnswer[], _language: ReviewLanguage): string {
  return composeReview(questions, answers);
}
