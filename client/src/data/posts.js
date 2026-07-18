export const posts = [
  {
    slug: "pets-stress-and-staying-active",
    title: "How pets can ease stress and help you stay active",
    date: "2026-07-12",
    readingTime: "6 min read",
    excerpt:
      "What research says about pets, stress biology, and everyday movement — especially dog walking — plus simple ways to use this in a desk-heavy life.",
    tags: ["Stress", "Movement", "Evidence"],
  },
  {
    slug: "desk-work-stress-and-tension",
    title: "Why desk work leaves you tense: stress, posture, and what helps",
    date: "2026-07-12",
    readingTime: "6 min read",
    excerpt:
      "A clear look at what research says about computer work, neck and shoulder tension, and workplace stress — plus simple steps you can try today.",
    tags: ["Ergonomics", "Stress", "Evidence"],
  },
];

export function getPostBySlug(slug) {
  return posts.find((post) => post.slug === slug) ?? null;
}
