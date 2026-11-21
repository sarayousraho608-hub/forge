// ✏️ أسئلة جاهزة تظهر فوق خانة الكتابة في المحادثة. الضغط على سؤال يعرض جوابه فوراً (بلا ذكاء اصطناعي ولا استهلاك للحد اليومي).
// لإضافة سؤال: انسخي كتلة { q, a } كاملة. لحذف سؤال: احذفي الكتلة. الأجوبة بصوت المساعد (يتحدث عن يسرى).
// الجواب نص عادي، أو دالة تأخذ { available } عندما يتغير جوابه حسب توفرك للعمل.
export const QUICK = [
  {
    q: { ar: 'ما الذي تقدّمه يسرى؟', en: 'What does Yousra offer?' },
    a: {
      ar: 'تصمّم وتبرمج مواقع ويب بأفكار مبتكرة: واجهات تفاعلية، وخادماً وقاعدة بيانات عند الحاجة، مع اهتمام بالتجربة الكاملة من صوت وصورة وتفاعل.',
      en: 'She designs and builds websites with innovative ideas: interactive front ends, plus a server and database when needed, caring about the whole experience (sound, visuals, interaction).',
    },
  },
  {
    q: { ar: 'هل هي متاحة للعمل؟', en: 'Is she available for work?' },
    a: {
      ar: ({ available }) => (available
        ? 'نعم، متاحة للعمل حالياً. راسلها عبر نموذج «تواصل» أسفل الصفحة الرئيسية.'
        : 'هي مشغولة حالياً، لكن يمكنك مراسلتها عبر نموذج «تواصل» وستردّ حين تتوفر.'),
      en: ({ available }) => (available
        ? 'Yes, she is available for work right now. Write to her through the contact form at the bottom of the home page.'
        : 'She is busy at the moment, but you can write to her through the contact form and she will reply when she is free.'),
    },
  },
  {
    q: { ar: 'ما هي مشاريعها؟', en: 'What are her projects?' },
    a: {
      ar: 'تجد مشاريعها في قسم «المشاريع» بالصفحة الرئيسية: منها المنجَز وما قيد العمل وما هو قادم، مع نسبة التقدم لكل مشروع.',
      en: 'You can find them in the “Projects” section on the home page: finished, in progress and upcoming ones, each with its progress percentage.',
    },
  },
  {
    q: { ar: 'ما التقنيات التي تستعملها؟', en: 'Which technologies does she use?' },
    a: {
      ar: 'React للواجهات، وNode.js مع Express للخادم، وMongoDB لقاعدة البيانات. وتجد كل مهاراتها مع مستوى كل منها في قسم «المهارات».',
      en: 'React for the front end, Node.js with Express for the server, and MongoDB for the database. All her skills and levels are in the “Skills” section.',
    },
  },
  {
    q: { ar: 'كيف أتواصل معها؟', en: 'How can I contact her?' },
    a: {
      ar: 'عبر نموذج «تواصل» في أسفل الصفحة الرئيسية، أو من البريد وروابط LinkedIn وGitHub في تذييل الموقع.',
      en: 'Through the contact form at the bottom of the home page, or the email, LinkedIn and GitHub links in the footer.',
    },
  },
  {
    q: { ar: 'كيف أحصل على خصم 50%؟', en: 'How do I get the 50% discount?' },
    a: {
      ar: 'في صفحة «الجائزة» ثلاثة أسرار مخبّأة في الموقع. اكتشفها كلها لتحصل على كود خصم 50%، وهو لأول 100 شخص فقط.',
      en: 'The “Prize” page has three secrets hidden in the site. Find them all to get a 50% discount code, for the first 100 people only.',
    },
  },
];
