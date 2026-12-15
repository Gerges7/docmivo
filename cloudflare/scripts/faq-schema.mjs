/**
 * Keep visible tool FAQs and their JSON-LD FAQPage in sync.
 * A page must contain exactly one FAQPage object; malformed or missing schema
 * fails the production build instead of silently publishing stale answers.
 */
export function replaceFaqStructuredData(html, faqs, label = 'tool page') {
  if (!Array.isArray(faqs) || faqs.length < 2 || faqs.length > 8) {
    throw new Error('FAQ schema requires 2–8 reviewed question/answer pairs: ' + label);
  }
  const seen = new Set();
  for (const pair of faqs) {
    if (!Array.isArray(pair) || pair.length !== 2 ||
        pair.some(value => typeof value !== 'string' || !value.trim())) {
      throw new Error('FAQ schema contains an empty or invalid pair: ' + label);
    }
    const key = pair[0].trim().toLocaleLowerCase();
    if (seen.has(key)) throw new Error('FAQ schema contains a duplicate question: ' + label);
    seen.add(key);
  }

  let updatedCount = 0;
  const output = String(html).replace(
    /<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi,
    (block, source) => {
      let data;
      try { data = JSON.parse(source.trim()); } catch { return block; }
      let changed = false;
      const update = item => {
        if (!item || typeof item !== 'object' || item['@type'] !== 'FAQPage') return;
        item.mainEntity = faqs.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer }
        }));
        updatedCount++;
        changed = true;
      };
      if (Array.isArray(data)) data.forEach(update);
      else update(data);
      return changed ? '<script type="application/ld+json">' + JSON.stringify(data) + '</script>' : block;
    }
  );
  if (updatedCount !== 1) {
    throw new Error('Expected exactly one FAQPage JSON-LD object, found ' + updatedCount + ': ' + label);
  }
  return output;
}
