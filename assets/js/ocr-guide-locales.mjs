/* Reviewed translations of the existing OCR guide; limitations preserved. */
export const ocrGuidePhrases=new Map([
  [
    "OCR عربي وإنجليزي لملفات PDF الممسوحة: دليل لتحسين الدقة",
    [
      "Arabic and English OCR for scanned PDFs: improving recognition accuracy",
      "OCR arabe et anglais pour PDF numérisés : améliorer la reconnaissance",
      "OCR en árabe e inglés para PDF escaneados: mejorar la precisión"
    ]
  ],
  [
    "دليل DocMivo • مراجعة وتحديث 2026-10-12",
    [
      "DocMivo guide • Reviewed and updated 2026-10-12",
      "Guide DocMivo • Révisé et mis à jour le 12/10/2026",
      "Guía DocMivo • Revisada y actualizada el 12/10/2026"
    ]
  ],
  [
    "عندما يكون PDF مجرد صور لصفحات ورقية، البحث والنسخ لا يعملان لأن الملف لا يحتوي طبقة نص. OCR يحاول قراءة الصورة وتحويلها إلى حروف. النتيجة ليست تخمينًا سحريًا؛ جودة الصورة، اتجاه الصفحة، نوع الخط واللغة كلها تحدد الدقة.",
    [
      "When a PDF consists only of images of paper pages, search and copy do not work because there is no text layer. OCR attempts to recognize characters in the image. Its accuracy depends on image quality, page orientation, font and language.",
      "Lorsqu’un PDF contient uniquement des images de pages papier, la recherche et la copie ne fonctionnent pas faute de couche texte. L’OCR tente de reconnaître les caractères de l’image. Sa précision dépend de la qualité de l’image, de l’orientation, de la police et de la langue.",
      "Cuando un PDF contiene solo imágenes de páginas de papel, buscar y copiar no funciona porque no hay capa de texto. El OCR intenta reconocer los caracteres de la imagen. Su precisión depende de la calidad, orientación, fuente e idioma."
    ]
  ],
  [
    "اختبر أولًا: هل الملف يحتاج OCR أصلًا؟",
    [
      "First check whether the file needs OCR",
      "Vérifiez d’abord si le fichier nécessite l’OCR",
      "Comprueba primero si el archivo necesita OCR"
    ]
  ],
  [
    "حاول تحديد كلمة بالماوس أو البحث عن كلمة ظاهرة في الصفحة. إذا نجح البحث، فالملف يحتوي نصًا وقد لا يحتاج OCR. تشغيل OCR فوق نص موجود يمكن أن يزيد الحجم أو يخلق طبقة نص غير ضرورية.",
    [
      "Try selecting a word with the mouse or searching for a word visible on the page. If search works, the file contains text and may not need OCR. Running OCR over existing text can increase file size or create an unnecessary text layer.",
      "Essayez de sélectionner un mot ou de rechercher un mot visible sur la page. Si la recherche fonctionne, le fichier contient du texte et peut se passer d’OCR. Appliquer l’OCR à un texte existant peut augmenter la taille ou créer une couche inutile.",
      "Intenta seleccionar una palabra o buscar una palabra visible. Si la búsqueda funciona, el archivo contiene texto y puede no necesitar OCR. Aplicar OCR sobre texto existente puede aumentar el tamaño o crear una capa innecesaria."
    ]
  ],
  [
    "العربية تحتاج صورة نظيفة أكثر",
    [
      "Arabic needs a cleaner image",
      "L’arabe nécessite une image plus nette",
      "El árabe necesita una imagen más limpia"
    ]
  ],
  [
    "النقاط والتشكيل واتصال الحروف تجعل الضوضاء أكثر تأثيرًا. قص الحواف السوداء، صحح ميل الصفحة، وتجنب الصور شديدة الانضغاط. المستند الذي تم تصويره بكاميرا بزاوية مائلة أصعب من صفحة مسطحة ممسوحة ضوئيًا حتى لو كانت الدقة الاسمية متشابهة.",
    [
      "Dots, diacritics and connected letters make noise more disruptive. Crop black edges, correct page skew and avoid heavily compressed images. An angled camera photograph is harder to recognize than a flat scan even at similar nominal resolution.",
      "Les points, signes diacritiques et lettres liées rendent le bruit plus gênant. Rognez les bords noirs, corrigez l’inclinaison et évitez les images fortement compressées. Une photo oblique est plus difficile à reconnaître qu’un scan à plat, même à résolution nominale comparable.",
      "Los puntos, diacríticos y letras unidas hacen que el ruido afecte más. Recorta bordes negros, corrige la inclinación y evita imágenes muy comprimidas. Una foto tomada en ángulo es más difícil de reconocer que un escaneo plano incluso con resolución nominal similar."
    ]
  ],
  [
    "اختيار اللغة مهم",
    [
      "Language selection matters",
      "Le choix de la langue compte",
      "La elección del idioma importa"
    ]
  ],
  [
    "إذا كان المستند عربيًا مع أرقام ومصطلحات إنجليزية، استخدم نموذجًا يدعم اللغتين بدل إجبار OCR على العربية فقط. هذا يقلل تحويل ID أو أسماء المقررات الإنجليزية إلى رموز غريبة. وفي المستند الإنجليزي الخالص، تحديد الإنجليزية فقط قد يكون أسرع وأدق.",
    [
      "For Arabic documents containing numbers and English terms, use a model supporting both languages rather than forcing Arabic alone. This reduces the chance that IDs or English course names become garbled. For entirely English documents, choosing English alone may be faster and more accurate.",
      "Pour un document arabe comportant des chiffres et termes anglais, choisissez un modèle bilingue plutôt que l’arabe seul. Cela réduit le risque d’altérer les identifiants ou noms de cours anglais. Pour un document entièrement anglais, choisir seulement l’anglais peut être plus rapide et précis.",
      "En documentos árabes con números y términos ingleses, usa un modelo compatible con ambos idiomas en vez de forzar solo árabe. Así reduces errores en identificadores o nombres de asignaturas en inglés. Si todo el documento está en inglés, seleccionar solo inglés puede ser más rápido y preciso."
    ]
  ],
  [
    "OCR لا يساوي إعادة إنشاء التصميم",
    [
      "OCR is not layout reconstruction",
      "L’OCR ne recrée pas la mise en page",
      "OCR no equivale a reconstruir el diseño"
    ]
  ],
  [
    "الهدف المعتاد هو استخراج النص أو إضافة طبقة بحث فوق صورة الصفحة، وليس إعادة بناء Word مطابق. الجداول المعقدة والأعمدة قد تُقرأ بترتيب مختلف. لذلك إذا كنت تحتاج بيانات منظمة من جدول، راجعها يدويًا بعد الاستخراج.",
    [
      "The usual goal is to extract text or add a searchable layer over the page image, not to reconstruct an identical Word document. Complex tables and columns may be read in a different order. If you need structured table data, review it manually after extraction.",
      "Le but habituel est d’extraire le texte ou d’ajouter une couche de recherche sur l’image, non de recréer un document Word identique. Les tableaux complexes et colonnes peuvent être lus dans un ordre différent. Si vous avez besoin de données structurées, vérifiez-les manuellement après extraction.",
      "El objetivo habitual es extraer texto o añadir una capa de búsqueda sobre la imagen, no reconstruir un Word idéntico. Las tablas complejas y columnas pueden leerse en otro orden. Si necesitas datos estructurados, revísalos manualmente tras extraerlos."
    ]
  ],
  [
    "كيف تراجع النتيجة؟",
    [
      "How to review the result",
      "Comment vérifier le résultat",
      "Cómo revisar el resultado"
    ]
  ],
  [
    "اختر خمس مناطق صعبة: عنوان كبير، سطر عربي صغير، رقم طويل، اسم إنجليزي، وخانة في جدول. إذا كانت هذه العينات صحيحة غالبًا فالمستند مناسب. في ملفات حساسة مثل درجات أو عقود، لا تعتمد على OCR وحده دون مقارنة بالصورة الأصلية.",
    [
      "Choose five difficult areas: a large heading, a small Arabic line, a long number, an English name and a table cell. If these samples are correct, the document is likely usable. For sensitive files such as grades or contracts, do not rely on OCR alone without comparing against the original image.",
      "Choisissez cinq zones difficiles : un grand titre, une petite ligne arabe, un nombre long, un nom anglais et une cellule de tableau. Si ces échantillons sont corrects, le document est probablement utilisable. Pour des documents sensibles, comme des notes ou contrats, ne vous fiez pas uniquement à l’OCR sans comparaison à l’image originale.",
      "Elige cinco zonas difíciles: un título grande, una línea árabe pequeña, un número largo, un nombre inglés y una celda. Si las muestras son correctas, probablemente el documento sea utilizable. En archivos sensibles como notas o contratos, no confíes solo en OCR sin comparar con la imagen original."
    ]
  ],
  [
    "قائمة مراجعة سريعة",
    [
      "Quick checklist",
      "Liste de contrôle rapide",
      "Lista de comprobación rápida"
    ]
  ],
  [
    "التدوير الصحيح قبل OCR أهم من زيادة الدقة بشكل مبالغ.",
    [
      "Correct rotation before OCR matters more than excessive resolution increases.",
      "Corriger la rotation avant l’OCR importe davantage qu’augmenter excessivement la résolution.",
      "Corregir la rotación antes de OCR importa más que aumentar excesivamente la resolución."
    ]
  ],
  [
    "احتفظ بصورة الصفحة داخل PDF القابل للبحث حتى تستطيع مراجعة النص مقابل الأصل.",
    [
      "Keep the original page image in searchable PDFs so you can check recognized text against it.",
      "Conservez l’image de la page dans les PDF interrogeables afin de vérifier le texte reconnu par rapport à l’original.",
      "Conserva la imagen de la página en los PDF con búsqueda para comparar el texto reconocido con el original."
    ]
  ],
  [
    "الأختام والكتابة اليدوية قد لا تُقرأ reliably؛ تعامل معها كصورة تحتاج مراجعة بشرية.",
    [
      "Stamps and handwriting may not be recognized reliably; treat them as images requiring human review.",
      "Les cachets et l’écriture manuscrite peuvent être mal reconnus ; traitez-les comme des images nécessitant une vérification humaine.",
      "Los sellos y la escritura a mano pueden reconocerse de forma poco fiable; trátalos como imágenes que requieren revisión humana."
    ]
  ],
  [
    "أدوات مرتبطة",
    [
      "Related tools",
      "Outils associés",
      "Herramientas relacionadas"
    ]
  ],
  [
    "مثال تدقيق OCR على مستند مختلط اللغة",
    [
      "Example: checking OCR on a mixed-language document",
      "Exemple : vérifier l’OCR d’un document bilingue",
      "Ejemplo: comprobar OCR en un documento bilingüe"
    ]
  ],
  [
    "افترض صفحة فيها اسم عربي ورقم طلب مثل",
    [
      "Imagine a page with an Arabic name and an order number such as",
      "Imaginez une page contenant un nom arabe et un numéro de demande comme",
      "Imagina una página con un nombre árabe y un número de solicitud como"
    ]
  ],
  [
    "وتاريخ وعمود للمجموع. قبل نسخ النص المستخرج إلى نموذج آخر، قارنه بالصورة الأصلية في أربعة مواضع:",
    [
      "and a date and total column. Before copying the extracted text into another form, compare four areas against the original image:",
      "ainsi qu’une date et une colonne de total. Avant de copier le texte extrait dans un autre formulaire, comparez quatre zones à l’image originale :",
      "además de una fecha y una columna de total. Antes de copiar el texto extraído en otro formulario, compara cuatro zonas con la imagen original:"
    ]
  ],
  [
    "الاسم العربي:",
    [
      "Arabic name:",
      "Nom arabe :",
      "Nombre árabe:"
    ]
  ],
  [
    "هل الحروف متصلة كما في الأصل؟ راقب خصوصًا الأسماء التي تحتوي نقاطًا أو همزات.",
    [
      "Are the letters connected as in the original? Pay particular attention to names containing dots or hamzas.",
      "Les lettres sont-elles liées comme dans l’original ? Vérifiez particulièrement les noms contenant des points ou des hamzas.",
      "¿Están las letras unidas como en el original? Presta especial atención a nombres con puntos o hamzas."
    ]
  ],
  [
    "الرمز الإنجليزي:",
    [
      "English code:",
      "Code anglais :",
      "Código inglés:"
    ]
  ],
  [
    "هل بقي",
    [
      "Did",
      "Le code",
      "¿Se mantuvo"
    ]
  ],
  [
    "بالترتيب نفسه أم التبس الحرف",
    [
      "retain the same order, or was the letter",
      "a-t-il gardé le même ordre, ou la lettre",
      "en el mismo orden, o se confundió la letra"
    ]
  ],
  [
    "بالرقم",
    [
      "confused with the digit",
      "a-t-elle été confondue avec le chiffre",
      "con el dígito"
    ]
  ],
  [
    "التاريخ والقيمة:",
    [
      "Date and value:",
      "Date et valeur :",
      "Fecha y valor:"
    ]
  ],
  [
    "هل بقي ترتيب الأرقام والفواصل العشرية والشرطات كما هو؟",
    [
      "Are numbers, decimal separators and hyphens still in the correct order?",
      "L’ordre des chiffres, séparateurs décimaux et tirets est-il conservé ?",
      "¿Se conserva el orden de números, separadores decimales y guiones?"
    ]
  ],
  [
    "الجدول:",
    [
      "Table:",
      "Tableau :",
      "Tabla:"
    ]
  ],
  [
    "هل الأرقام مرتبطة بصفوفها الصحيحة أم أصبح النص سلسلة متصلة بلا أعمدة؟",
    [
      "Are numbers associated with the correct rows, or has the text become a continuous sequence without columns?",
      "Les chiffres sont-ils associés aux bonnes lignes, ou le texte est-il devenu une suite continue sans colonnes ?",
      "¿Están los números asociados a sus filas correctas o se convirtió el texto en una secuencia sin columnas?"
    ]
  ],
  [
    "إذا كان الملف نصيًا قابلًا للبحث أصلًا، استعمل",
    [
      "If the file already contains searchable text, use",
      "Si le fichier contient déjà du texte interrogeable, utilisez",
      "Si el archivo ya contiene texto con búsqueda, usa"
    ]
  ],
  [
    "استخراج النص",
    [
      "Extract text",
      "Extraire le texte",
      "Extraer texto"
    ]
  ],
  [
    "بدل OCR. وإذا كان صورة، فإن",
    [
      "instead of OCR. If it is an image,",
      "plutôt que l’OCR. S’il s’agit d’une image,",
      "en lugar de OCR. Si es una imagen,"
    ]
  ],
  [
    "OCR المحلي",
    [
      "local OCR",
      "l’OCR local",
      "el OCR local"
    ]
  ],
  [
    "في النسخة الحالية ينتج TXT للمراجعة. ميزة إنشاء PDF قابل للبحث مباشرة ليست متاحة الآن، ولا ينبغي تقديم TXT على أنه مستند PDF جديد.",
    [
      "in the current version produces TXT for review. Direct searchable PDF creation is not currently available; TXT should not be presented as a new PDF document.",
      "dans la version actuelle produit un TXT à vérifier. La création directe de PDF interrogeables n’est pas disponible actuellement ; un TXT ne doit pas être présenté comme un nouveau PDF.",
      "en la versión actual genera TXT para revisión. La creación directa de PDF con búsqueda no está disponible actualmente; no se debe presentar TXT como un nuevo documento PDF."
    ]
  ],
  [
    "للملفات الرسمية أو الطبية أو المالية استخدم OCR للمساعدة في الإدخال، لكن تحقق من كل رقم واسم مهم يدويًا قبل الاعتماد عليه.",
    [
      "For official, medical or financial files, use OCR to assist data entry, but verify every important number and name manually before relying on it.",
      "Pour les documents officiels, médicaux ou financiers, utilisez l’OCR comme aide à la saisie, mais vérifiez manuellement chaque chiffre et nom important avant de vous y fier.",
      "Para documentos oficiales, médicos o financieros, usa OCR como ayuda para introducir datos, pero verifica manualmente cada número y nombre importante antes de confiar en él."
    ]
  ],
  [
    "OCR قابل للبحث",
    [
      "Searchable OCR",
      "OCR avec recherche",
      "OCR con búsqueda"
    ]
  ],
  [
    "تعرف على طريقة اختبار DocMivo للأدوات والنتائج ←",
    [
      "Learn how DocMivo tests its tools and results →",
      "Découvrez comment DocMivo teste ses outils et résultats →",
      "Descubre cómo DocMivo prueba sus herramientas y resultados →"
    ]
  ],
  [
    "OCR عربي وإنجليزي لملفات PDF الممسوحة: دليل لتحسين الدقة | DocMivo",
    [
      "Arabic and English OCR for scanned PDFs | DocMivo",
      "OCR arabe et anglais pour PDF numérisés | DocMivo",
      "OCR árabe e inglés para PDF escaneados | DocMivo"
    ]
  ],
  [
    "OCR عربي وإنجليزي: تحسين دقة PDF | DocMivo",
    [
      "Arabic and English OCR: improve PDF recognition | DocMivo",
      "OCR arabe et anglais : améliorer la reconnaissance PDF | DocMivo",
      "OCR árabe e inglés: mejorar el reconocimiento PDF | DocMivo"
    ]
  ]
]);

ocrGuidePhrases.set('؟',['?',' ?','?']);

ocrGuidePhrases.set('متوقفة مؤقتًا',['Temporarily unavailable','Temporairement indisponible','Temporalmente no disponible']);
