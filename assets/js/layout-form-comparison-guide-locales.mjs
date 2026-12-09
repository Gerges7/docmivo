// Exact remaining authored phrases from CI artifact 16317543147.
export const layoutFormComparisonPhrases=new Map([
  [
    "المقارنة البصرية تحول الصفحات إلى صور وتقيس الاختلافات. هذه الطريقة قوية لاكتشاف تغيير موضع أو سطر، لكنها قد تعتبر اختلاف الخط أو anti-aliasing فرقًا حتى عندما يكون النص نفسه.",
    [
      "Visual comparison renders pages as images and measures differences. It is effective at detecting changes in position or lines, but may flag font or anti-aliasing differences even when the text is identical.",
      "La comparaison visuelle transforme les pages en images et mesure les différences. Elle détecte efficacement les changements de position ou de ligne, mais peut signaler des différences de police ou d’anticrénelage même si le texte est identique.",
      "La comparación visual convierte las páginas en imágenes y mide diferencias. Detecta cambios de posición o líneas, pero puede señalar diferencias de fuente o suavizado incluso con texto idéntico."
    ]
  ],
  [
    "ابدأ من عدد الصفحات",
    [
      "Start with the page count",
      "Commencez par le nombre de pages",
      "Empieza por el número de páginas"
    ]
  ],
  [
    "إذا اختلف عدد الصفحات، فهذه إشارة كبيرة قبل أي قياس بكسلات. حدد هل أُضيفت صفحة أو تغير التفاف النص فدفع جزءًا إلى صفحة جديدة.",
    [
      "A different page count is a major clue before any pixel measurement. Determine whether a page was added or changed text wrapping pushed content onto a new page.",
      "Un nombre de pages différent est un indice important avant toute mesure des pixels. Déterminez si une page a été ajoutée ou si le changement des retours à la ligne a repoussé du contenu sur une nouvelle page.",
      "Un número de páginas distinto es una señal importante antes de medir píxeles. Determina si se añadió una página o si un cambio de ajuste del texto desplazó contenido a otra página."
    ]
  ],
  [
    "الخطوط قد تصنع آلاف البكسلات المختلفة",
    [
      "Fonts can produce thousands of differing pixels",
      "Les polices peuvent produire des milliers de pixels différents",
      "Las fuentes pueden generar miles de píxeles distintos"
    ]
  ],
  [
    "نفس جملة النص بخط بديل أو محرك عرض آخر يمكن أن تغير حواف كل حرف. لذلك نسبة فرق مرتفعة لا تعني تلقائيًا أن المحتوى تغير. انظر إلى شكل مناطق الفرق: إذا كانت حول كل حرف بالتساوي، السبب غالبًا rendering.",
    [
      "The same sentence rendered with a substitute font or different engine may have different edges on every letter. A high difference percentage therefore does not automatically indicate changed content. Inspect the shape of difference regions: even differences around every letter often result from rendering.",
      "La même phrase avec une police de substitution ou un autre moteur de rendu peut modifier les contours de chaque lettre. Un taux élevé ne signifie donc pas automatiquement que le contenu a changé. Observez les zones : des différences uniformes autour de chaque lettre proviennent souvent du rendu.",
      "La misma frase con una fuente sustituta u otro motor de renderizado puede cambiar los bordes de cada letra. Un porcentaje alto no implica automáticamente cambios de contenido. Examina las zonas: diferencias uniformes alrededor de cada letra suelen deberse al renderizado."
    ]
  ],
  [
    "ابحث عن كتل لا عن نقاط",
    [
      "Look for clusters, not isolated dots",
      "Recherchez des blocs, pas des points isolés",
      "Busca bloques, no puntos aislados"
    ]
  ],
  [
    "تغيير رقم فاتورة أو حذف سطر يظهر ككتلة مركزة في مكان محدد. أما اختلاف anti-aliasing فينتشر على حواف النص في الصفحة. الخريطة البصرية أهم من رقم النسبة وحده.",
    [
      "A changed invoice number or deleted line appears as a concentrated region. Anti-aliasing differences instead spread along text edges across the page. The visual map matters more than the percentage alone.",
      "Un numéro de facture modifié ou une ligne supprimée apparaît dans une zone concentrée. Les différences d’anticrénelage se répartissent plutôt sur les contours du texte. La carte visuelle importe davantage que le seul pourcentage.",
      "Un número de factura cambiado o una línea eliminada aparece como una zona concentrada. Las diferencias de suavizado se distribuyen por los bordes del texto. El mapa visual importa más que el porcentaje aislado."
    ]
  ],
  [
    "المقارنة النصية والبصرية تكملان بعضهما",
    [
      "Text and visual comparisons complement each other",
      "Les comparaisons textuelle et visuelle se complètent",
      "Las comparaciones textual y visual se complementan"
    ]
  ],
  [
    "المقارنة النصية تجد تغيير الكلمات لكنها قد تفوّت تحريك عنصر. البصرية تجد تحريك العنصر لكنها قد تتأثر بالخط. في مستندات حساسة، استخدم الطريقتين عندما يكون ذلك ممكنًا.",
    [
      "Text comparison finds changed words but may miss moved elements. Visual comparison detects movement but may be affected by fonts. For sensitive documents, use both when possible.",
      "La comparaison textuelle repère les mots modifiés mais peut manquer un déplacement. La comparaison visuelle détecte ce déplacement mais peut être influencée par les polices. Pour les documents sensibles, utilisez les deux si possible.",
      "La comparación textual detecta cambios de palabras, pero puede omitir elementos desplazados. La visual detecta desplazamientos, pero puede verse afectada por fuentes. En documentos sensibles, usa ambas cuando sea posible."
    ]
  ],
  [
    "مثال التحويل من Word",
    [
      "Example: conversion from Word",
      "Exemple : conversion depuis Word",
      "Ejemplo: conversión desde Word"
    ]
  ],
  [
    "عند مقارنة PDF صادر من Word بآخر صادر من LibreOffice، قد يبقى الجدول والمحتوى متطابقين بينما تتغير الحروف قليلًا بسبب font substitution. هنا يجب التركيز على حدود الجداول، التفاف الأسطر، وعدد الصفحات أكثر من التطابق pixel-perfect.",
    [
      "When comparing a PDF exported from Word with one exported from LibreOffice, tables and content may remain identical while letters differ slightly due to font substitution. Focus on table borders, line wrapping and page count rather than pixel-perfect matching.",
      "En comparant un PDF exporté depuis Word à un autre issu de LibreOffice, tableaux et contenu peuvent rester identiques alors que les lettres diffèrent légèrement à cause de la substitution de polices. Privilégiez les bordures, retours à la ligne et nombre de pages plutôt qu’une correspondance pixel par pixel.",
      "Al comparar un PDF exportado desde Word con otro desde LibreOffice, las tablas y el contenido pueden ser idénticos mientras las letras cambian ligeramente por sustitución de fuentes. Prioriza bordes de tablas, saltos de línea y número de páginas antes que coincidencia exacta de píxeles."
    ]
  ],
  [
    "مسار مقارنة عملي من ثلاث مراحل",
    [
      "A practical three-stage comparison",
      "Une comparaison pratique en trois étapes",
      "Una comparación práctica en tres etapas"
    ]
  ],
  [
    "البنية أولًا:",
    [
      "Structure first:",
      "La structure d’abord :",
      "Primero, la estructura:"
    ]
  ],
  [
    "قارن عدد الصفحات ومقاس كل صفحة واتجاهها. اختلاف صفحة كاملة أو قصّ جزء من جدول أهم من فرق بسيط في حواف الحروف.",
    [
      "Compare page count, size and orientation. A whole-page discrepancy or cropped table matters more than slight differences in letter edges.",
      "Comparez le nombre, le format et l’orientation des pages. Une page entière différente ou un tableau rogné importe davantage que de faibles différences de contours.",
      "Compara número, tamaño y orientación de páginas. Una página completamente distinta o una tabla recortada importa más que pequeñas diferencias en bordes de letras."
    ]
  ],
  [
    "النص ثانيًا:",
    [
      "Text second:",
      "Le texte ensuite :",
      "Segundo, el texto:"
    ]
  ],
  [
    "استخرج النص من النسختين وقارن الأرقام والأسماء والعناوين. هذا يكشف تغيير المحتوى، لكنه قد لا يكشف تحريك صورة أو ختم.",
    [
      "Extract text from both copies and compare numbers, names and titles. This reveals content changes but may not detect a moved image or stamp.",
      "Extrayez le texte des deux versions et comparez chiffres, noms et titres. Cela révèle les modifications du contenu, mais pas forcément le déplacement d’une image ou d’un cachet.",
      "Extrae el texto de ambas copias y compara números, nombres y títulos. Detecta cambios de contenido, pero quizá no el desplazamiento de una imagen o sello."
    ]
  ],
  [
    "الصورة أخيرًا:",
    [
      "Images last:",
      "L’image enfin :",
      "Por último, la imagen:"
    ]
  ],
  [
    "اعرض الصفحات بالدقة نفسها وبمحرك العرض نفسه، ثم افحص مناطق الاختلاف الكبيرة. لا تقارن لقطة من هاتف بصفحة رُندرت على الكمبيوتر.",
    [
      "Render pages at the same resolution with the same engine, then inspect large difference regions. Do not compare a phone screenshot with a computer-rendered page.",
      "Affichez les pages à la même résolution avec le même moteur, puis examinez les grandes zones de différence. Ne comparez pas une capture de téléphone avec une page rendue sur ordinateur.",
      "Renderiza las páginas a la misma resolución y con el mismo motor; después inspecciona las zonas de diferencia grandes. No compares una captura del móvil con una página renderizada en ordenador."
    ]
  ],
  [
    "إذا ظهرت نقاط اختلاف صغيرة حول كل حرف تقريبًا، فقد يكون السبب اختلاف الخط أو Anti-aliasing بين قارئين. أما كتلة كبيرة في مكان محدد فقد تشير إلى سطر محذوف أو صورة انتقلت أو جدول تغيّر. اقرأ خريطة الاختلاف بصريًا ولا تستخدم نسبة واحدة كحكم نهائي.",
    [
      "Small differences around almost every letter may result from font or anti-aliasing differences between viewers. A large cluster in one location may indicate a deleted line, moved image or changed table. Inspect the difference map visually rather than treating a single percentage as a final verdict.",
      "De petits écarts autour de presque chaque lettre peuvent résulter de différences de police ou d’anticrénelage entre lecteurs. Un grand bloc localisé peut signaler une ligne supprimée, une image déplacée ou un tableau modifié. Examinez la carte visuellement plutôt que de prendre un pourcentage unique pour verdict définitif.",
      "Pequeñas diferencias alrededor de casi cada letra pueden deberse a fuentes o suavizado distintos entre visores. Un bloque grande localizado puede indicar una línea eliminada, una imagen desplazada o una tabla modificada. Examina el mapa visualmente, sin usar un porcentaje único como veredicto."
    ]
  ],
  [
    "للمستندات الحساسة، اجمع بين مقارنة النص والصورة وافحص يدويًا صفحات التوقيع والأرقام والجداول. إذا كان أحد الملفين ممسوحًا ضوئيًا، قد تحتاج OCR للمساعدة في البحث، لكن راجع النص المستخرج مقابل صورة الصفحة لأن OCR قد يخطئ.",
    [
      "For sensitive documents, combine text and image comparison and manually inspect signature pages, numbers and tables. If one file is scanned, OCR may help with searching, but compare extracted text against the page image because OCR can make mistakes.",
      "Pour les documents sensibles, combinez les comparaisons textuelle et visuelle et examinez manuellement pages de signature, chiffres et tableaux. Si un fichier est numérisé, l’OCR peut faciliter la recherche, mais vérifiez le texte extrait sur l’image car l’OCR peut se tromper.",
      "En documentos sensibles, combina comparación textual y visual e inspecciona manualmente páginas de firmas, números y tablas. Si un archivo está escaneado, OCR puede ayudar a buscar, pero coteja el texto extraído con la imagen porque OCR puede equivocarse."
    ]
  ],
  [
    "قارن ملفات بنفس مقاس الصفحة ودقة الرندر.",
    [
      "Compare files at the same page size and render resolution.",
      "Comparez les fichiers au même format de page et à la même résolution de rendu.",
      "Compara archivos con igual tamaño de página y resolución de renderizado."
    ]
  ],
  [
    "راجع مناطق الاختلاف الكبيرة يدويًا.",
    [
      "Manually review large difference regions.",
      "Examinez manuellement les grandes zones de différence.",
      "Revisa manualmente las zonas de diferencia grandes."
    ]
  ],
  [
    "لا تستخدم نسبة واحدة كحكم نهائي على صحة المستند.",
    [
      "Do not use a single percentage as a final judgment of document correctness.",
      "Ne prenez pas un seul pourcentage comme verdict définitif sur l’exactitude du document.",
      "No uses un porcentaje único como juicio definitivo sobre la corrección del documento."
    ]
  ],
  [
    "N-up وBooklet يبدوان متشابهين لأن كلاهما يضع أكثر من صفحة على ورقة، لكن الهدف مختلف. N-up يقلل عدد الأوراق ببساطة، أما booklet فيعيد ترتيب الصفحات حتى تصبح صحيحة بعد الطي.",
    [
      "N-up and booklet look similar because both place several pages on one sheet, but their purposes differ. N-up simply reduces sheet count, whereas booklet rearranges pages into the correct order after folding.",
      "N-up et livret se ressemblent car les deux placent plusieurs pages sur une feuille, mais leurs objectifs diffèrent. N-up réduit simplement le nombre de feuilles, tandis que le livret réorganise les pages dans l’ordre correct après pliage.",
      "N-up y folleto parecen similares porque ambos colocan varias páginas en una hoja, pero sus objetivos difieren. N-up reduce la cantidad de hojas, mientras que folleto reordena las páginas para que queden correctas al plegar."
    ]
  ],
  [
    "N-up: أكثر من صفحة على ورقة",
    [
      "N-up: several pages on one sheet",
      "N-up : plusieurs pages sur une feuille",
      "N-up: varias páginas en una hoja"
    ]
  ],
  [
    "2-up يضع صفحتين من المستند على وجه واحد بالترتيب. 4-up يضع أربع صفحات ويقلل الورق أكثر لكنه يصغر النص. يناسب مذكرات المراجعة والمسودات، وليس دائمًا المستندات التي تحتوي جداول صغيرة.",
    [
      "2-up places two document pages in order on one side. 4-up places four, saving more paper but reducing text size. It suits revision notes and drafts, though not always documents containing small tables.",
      "Le mode 2-up place deux pages dans l’ordre sur un côté. Le mode 4-up en place quatre, économisant davantage de papier mais réduisant le texte. Il convient aux notes de révision et brouillons, pas toujours aux documents avec petits tableaux.",
      "2-up coloca dos páginas en orden en una cara. 4-up coloca cuatro y ahorra más papel, pero reduce el texto. Sirve para apuntes y borradores, aunque no siempre para documentos con tablas pequeñas."
    ]
  ],
  [
    "Booklet: ترتيب للطباعة والطي",
    [
      "Booklet: page order for printing and folding",
      "Livret : ordre pour impression et pliage",
      "Folleto: orden para impresión y plegado"
    ]
  ],
  [
    "الكتيب يحتاج ترتيبًا غير متسلسل؛ الصفحة الأخيرة قد تُطبع بجوار الأولى على ورقة واحدة. بعد الطباعة على الوجهين والطي، يعود التسلسل طبيعيًا. لذلك لا تحاول تقييم ترتيب ملف booklet بالقراءة على الشاشة فقط.",
    [
      "A booklet needs non-sequential page arrangement: the last page may be printed beside the first on one sheet. After duplex printing and folding, normal order is restored. Do not judge booklet order solely by reading it on screen.",
      "Un livret nécessite un ordre non séquentiel : la dernière page peut être imprimée à côté de la première sur une feuille. Après impression recto verso et pliage, l’ordre normal revient. Ne jugez donc pas l’ordre d’un livret uniquement à l’écran.",
      "Un folleto requiere un orden no secuencial: la última página puede imprimirse junto a la primera en una hoja. Al imprimir a doble cara y plegar, se recupera el orden normal. No juzgues el orden del folleto solo en pantalla."
    ]
  ],
  [
    "عدد الصفحات ومضاعفات الأربعة",
    [
      "Page count and multiples of four",
      "Nombre de pages et multiples de quatre",
      "Número de páginas y múltiplos de cuatro"
    ]
  ],
  [
    "الكتيب التقليدي المكوّن من أوراق مطوية يحتاج عدد صفحات مناسبًا لمجموعات من أربعة. إذا كان العدد غير مناسب، قد تحتاج صفحات بيضاء في النهاية أو مواضع محددة حسب الأداة.",
    [
      "A traditional booklet made of folded sheets needs a page count suitable for groups of four. If the count does not fit, blank pages may be needed at the end or in specific positions depending on the tool.",
      "Un livret traditionnel composé de feuilles pliées nécessite un nombre de pages adapté aux groupes de quatre. Sinon, des pages blanches peuvent être nécessaires à la fin ou à certains emplacements selon l’outil.",
      "Un folleto tradicional de hojas plegadas necesita un número de páginas adecuado para grupos de cuatro. Si no encaja, pueden necesitarse páginas en blanco al final o en posiciones concretas según la herramienta."
    ]
  ],
  [
    "اختبر ورقتين قبل الطباعة الكاملة",
    [
      "Test two sheets before printing everything",
      "Testez deux feuilles avant l’impression complète",
      "Prueba dos hojas antes de imprimir todo"
    ]
  ],
  [
    "اطبع نطاقًا صغيرًا، اقلب الورق حسب إعداد long-edge أو short-edge، واطوه. هذه التجربة تكشف اتجاه الوجه الخلفي وحافة الطي قبل استهلاك الورق.",
    [
      "Print a small range, flip the paper using the long-edge or short-edge setting and fold it. This test reveals back-side orientation and the folding edge before wasting paper.",
      "Imprimez une petite plage, retournez le papier selon le réglage bord long ou bord court, puis pliez-le. Ce test révèle l’orientation du verso et le bord de pliage avant de gaspiller du papier.",
      "Imprime un rango pequeño, gira el papel según borde largo o corto y pliégalo. Esta prueba revela la orientación del reverso y el borde de plegado antes de gastar papel."
    ]
  ],
  [
    "الهامش وحجم الخط",
    [
      "Margins and font size",
      "Marges et taille de police",
      "Márgenes y tamaño de fuente"
    ]
  ],
  [
    "عند وضع صفحتين A4 على ورقة A4، كل صفحة تصبح أصغر بكثير. إذا كان الخط الأصلي 9pt، قد يصبح مرهقًا. أحيانًا الأفضل استخدام ورق أكبر أو 2-up بدل 4-up.",
    [
      "Placing two A4 pages on one A4 sheet makes each much smaller. An original 9 pt font may become hard to read. Sometimes larger paper or 2-up rather than 4-up is preferable.",
      "Placer deux pages A4 sur une feuille A4 réduit fortement chaque page. Une police initiale de 9 pt peut devenir difficile à lire. Un papier plus grand ou le mode 2-up plutôt que 4-up peut être préférable.",
      "Colocar dos páginas A4 en una hoja A4 reduce mucho cada una. Una fuente original de 9 pt puede resultar difícil de leer. A veces conviene papel mayor o 2-up en vez de 4-up."
    ]
  ],
  [
    "اختيار التخطيط المناسب للمهمة",
    [
      "Choose the layout for the task",
      "Choisir la disposition adaptée à la tâche",
      "Elegir el diseño adecuado para la tarea"
    ]
  ],
  [
    "صفحتان على الورقة؛ خيار مناسب للمذكرات والمسودات التي ما زال النص فيها يحتاج قراءة.",
    [
      "Two pages per sheet; suitable for notes and drafts whose text still needs to be readable.",
      "Deux pages par feuille ; convient aux notes et brouillons dont le texte doit rester lisible.",
      "Dos páginas por hoja; apropiado para apuntes y borradores cuyo texto debe seguir siendo legible."
    ]
  ],
  [
    "أربع صفحات على الورقة؛ يقلل الورق أكثر لكنه يصغّر الخط، لذلك افحص الجداول والأرقام قبل اعتماده.",
    [
      "Four pages per sheet; saves more paper but shrinks text, so check tables and numbers before choosing it.",
      "Quatre pages par feuille ; économise davantage de papier mais réduit le texte. Vérifiez tableaux et chiffres avant de l’adopter.",
      "Cuatro páginas por hoja; ahorra más papel, pero reduce el texto. Revisa tablas y números antes de elegirlo."
    ]
  ],
  [
    "يعيد ترتيب الصفحات للطباعة على الوجهين والطي من المنتصف، وليس مجرد تصغير أربع صفحات على ورقة.",
    [
      "Reorders pages for duplex printing and folding down the middle, rather than merely shrinking four pages onto one sheet.",
      "Réorganise les pages pour l’impression recto verso et le pliage central, au lieu de simplement réduire quatre pages sur une feuille.",
      "Reordena páginas para impresión a doble cara y plegado central, en lugar de simplemente reducir cuatro páginas a una hoja."
    ]
  ],
  [
    "في أداة N-up الحالية تختار 2-up أو 4-up واتجاه الورقة رأسيًا أو أفقيًا. أما Booklet فيجهز ورق A4 أفقيًا، ويضيف صفحات فارغة عند الحاجة حتى يصبح العدد من مضاعفات أربعة. هذا السلوك متوقع في الكتيبات المطوية، لكنه قد ينتج صفحات بيضاء في النهاية.",
    [
      "The current N-up tool offers 2-up or 4-up with portrait or landscape orientation. Booklet prepares landscape A4 and adds blank pages as needed to make the count a multiple of four. This is expected for folded booklets but may leave blank pages at the end.",
      "L’outil N-up actuel propose 2-up ou 4-up en orientation portrait ou paysage. Livret prépare de l’A4 paysage et ajoute au besoin des pages blanches pour atteindre un multiple de quatre. Ce comportement est normal pour les livrets pliés, mais peut laisser des pages blanches à la fin.",
      "La herramienta N-up actual ofrece 2-up o 4-up con orientación vertical u horizontal. Folleto prepara A4 horizontal y añade páginas en blanco si hace falta para alcanzar un múltiplo de cuatro. Es normal en folletos plegados, pero puede dejar páginas blancas al final."
    ]
  ],
  [
    "اختبار طباعة صغير",
    [
      "A small print test",
      "Un petit test d’impression",
      "Una pequeña prueba de impresión"
    ]
  ],
  [
    "قبل طباعة مستند كامل، اطبع أول ورقتين على الوجهين، وجرب إعداد قلب الورق على الحافة الطويلة أو القصيرة حسب الطابعة، ثم اطوِ الورق. تحقق من ترتيب الغلاف والصفحة الأخيرة والصفحات الداخلية. ملف PDF يبدو مرتبًا على الشاشة قد يخرج مقلوبًا إذا كان إعداد Duplex في الطابعة مختلفًا.",
    [
      "Before printing a complete document, print the first two sheets double-sided, try long-edge or short-edge flipping for your printer, then fold them. Verify the cover, final page and inner page order. A PDF that looks correct on screen may print upside down if the printer's duplex setting differs.",
      "Avant d’imprimer tout le document, imprimez les deux premières feuilles recto verso, testez le retournement bord long ou bord court selon l’imprimante, puis pliez-les. Vérifiez la couverture, la dernière page et l’ordre intérieur. Un PDF correct à l’écran peut sortir à l’envers si le réglage recto verso diffère.",
      "Antes de imprimir todo, imprime las dos primeras hojas a doble cara, prueba el giro por borde largo o corto según la impresora y pliégalas. Verifica portada, última página y orden interior. Un PDF correcto en pantalla puede salir invertido si cambia el ajuste dúplex."
    ]
  ],
  [
    "لا تستخدم 4-up لمستندات تحتاج قراءة أرقام صغيرة.",
    [
      "Do not use 4-up for documents requiring small numbers to remain readable.",
      "N’utilisez pas le mode 4-up pour les documents dont les petits chiffres doivent rester lisibles.",
      "No uses 4-up en documentos que requieren leer números pequeños."
    ]
  ],
  [
    "اختبر اتجاه duplex لأن الطابعات تختلف.",
    [
      "Test duplex orientation because printers differ.",
      "Testez l’orientation recto verso, car les imprimantes diffèrent.",
      "Prueba la orientación dúplex porque las impresoras varían."
    ]
  ],
  [
    "احتفظ بملف المصدر قبل إعادة ترتيب booklet.",
    [
      "Keep the source file before booklet rearrangement.",
      "Conservez le fichier source avant la réorganisation en livret.",
      "Conserva el archivo original antes de reordenar como folleto."
    ]
  ],
  [
    "تغيير الحجم",
    [
      "Resize",
      "Redimensionner",
      "Cambiar tamaño"
    ]
  ],
  [
    "ليس كل مربع ظاهر في PDF حقلًا قابلًا للتعبئة. بعض النماذج هي صور فقط، وبعضها يحتوي AcroForm حقيقي يمكن للبرنامج قراءة أسماء حقوله وقيمها. معرفة النوع تحدد الطريقة المناسبة للتعبئة.",
    [
      "Not every visible box in a PDF is fillable. Some forms are images only, while others contain real AcroForm fields whose names and values software can read. Identifying the type determines the appropriate filling method.",
      "Toutes les cases visibles dans un PDF ne sont pas remplissables. Certains formulaires ne sont que des images, tandis que d’autres contiennent de vrais champs AcroForm dont le logiciel peut lire les noms et valeurs. Identifier le type détermine la méthode de remplissage.",
      "No todas las casillas visibles en un PDF se pueden rellenar. Algunos formularios son solo imágenes y otros contienen campos AcroForm reales cuyos nombres y valores puede leer el software. Identificar el tipo determina cómo rellenarlos."
    ]
  ],
  [
    "كيف تعرف أن الملف يحتوي حقولًا؟",
    [
      "How can you tell if a file contains fields?",
      "Comment savoir si le fichier contient des champs ?",
      "¿Cómo saber si el archivo contiene campos?"
    ]
  ],
  [
    "انقر داخل مربع. إذا ظهر مؤشر كتابة أو قائمة اختيار، غالبًا يوجد حقل تفاعلي. يمكن أيضًا فحص قائمة الحقول برمجيًا. إذا لم توجد حقول، قد تحتاج إضافة نص يدويًا أو OCR ثم تحرير منفصل.",
    [
      "Click inside a box. If a text cursor or dropdown appears, there is probably an interactive field. You can also inspect the field list programmatically. If no fields exist, you may need to add text manually or use OCR followed by separate editing.",
      "Cliquez dans une case. Si un curseur de saisie ou une liste apparaît, il s’agit probablement d’un champ interactif. Vous pouvez aussi examiner la liste des champs par programme. En l’absence de champs, il peut être nécessaire d’ajouter du texte manuellement ou d’utiliser l’OCR puis une édition séparée.",
      "Haz clic en una casilla. Si aparece un cursor de texto o una lista, probablemente hay un campo interactivo. También puedes inspeccionar la lista de campos mediante software. Si no hay campos, quizá debas añadir texto manualmente o usar OCR y después editar por separado."
    ]
  ],
  [
    "أسماء الحقول أهم من شكلها",
    [
      "Field names matter more than appearance",
      "Les noms des champs importent plus que leur apparence",
      "Los nombres de campos importan más que su aspecto"
    ]
  ],
  [
    "الحقل الظاهر باسم Name قد يكون اسمه الداخلي Text1 أو applicant_name. عند التعبئة الآلية يجب مطابقة الاسم الداخلي. في النماذج الكبيرة، فحص الحقول أولًا يمنع إدخال البيانات في موضع خاطئ.",
    [
      "A field labeled Name may have the internal name Text1 or applicant_name. Automated filling must match the internal name. Inspecting fields first prevents data from going into the wrong place in large forms.",
      "Un champ affiché comme Name peut porter le nom interne Text1 ou applicant_name. Le remplissage automatique doit correspondre au nom interne. Dans les grands formulaires, inspecter les champs évite de placer des données au mauvais endroit.",
      "Un campo visible como Name puede tener el nombre interno Text1 o applicant_name. El rellenado automático debe coincidir con ese nombre. Inspeccionar primero los campos evita colocar datos en lugares incorrectos en formularios grandes."
    ]
  ],
  [
    "القوائم ومربعات الاختيار",
    [
      "Dropdowns and checkboxes",
      "Listes déroulantes et cases à cocher",
      "Listas desplegables y casillas"
    ]
  ],
  [
    "ليست كل الحقول نصية. checkbox وradio وdropdown لها قيم مقبولة محددة. إدخال نص عشوائي قد لا يعمل. افحص الخيارات المتاحة قبل ملء النموذج.",
    [
      "Not every field is textual. Checkboxes, radio buttons and dropdowns accept specific values. Arbitrary text may not work. Inspect available options before filling the form.",
      "Tous les champs ne sont pas textuels. Cases à cocher, boutons radio et listes déroulantes acceptent des valeurs précises. Un texte arbitraire peut échouer. Examinez les options avant de remplir le formulaire.",
      "No todos los campos son de texto. Casillas, botones de opción y listas desplegables aceptan valores específicos. Un texto arbitrario puede no funcionar. Revisa las opciones antes de rellenar el formulario."
    ]
  ],
  [
    "متى تستخدم Flatten؟",
    [
      "When should you flatten forms?",
      "Quand aplatir un formulaire ?",
      "¿Cuándo aplanar formularios?"
    ]
  ],
  [
    "Flatten يحول القيم المرئية إلى محتوى ثابت ويزيل أو يعطل قابلية تعديل الحقول، وهو مفيد عند إرسال نسخة نهائية لا تريد تغييرها بسهولة. لكن احتفظ بنسخة غير مسطحة إذا كنت قد تحتاج تعديل البيانات لاحقًا.",
    [
      "Flatten converts visible field values into fixed content and removes or disables field editing. It is useful for a final copy you do not want to be easily changed. Keep an unflattened copy if you may need to edit the data later.",
      "L’aplatissement transforme les valeurs visibles en contenu fixe et supprime ou désactive la modification des champs. Il est utile pour une copie finale que vous ne souhaitez pas voir facilement modifiée. Gardez une copie non aplatie si vous devez modifier les données ultérieurement.",
      "Aplanar convierte los valores visibles en contenido fijo y elimina o desactiva la edición de campos. Sirve para una copia final que no quieras modificar fácilmente. Conserva una copia sin aplanar si podrías necesitar editar datos más adelante."
    ]
  ],
  [
    "ملاحظة عن XFA",
    [
      "A note about XFA",
      "Une remarque sur XFA",
      "Una nota sobre XFA"
    ]
  ],
  [
    "بعض نماذج المؤسسات القديمة تعتمد XFA وليس AcroForm التقليدي. دعمها يختلف بين القراء والأدوات. إذا فتح الملف بشكل صحيح فقط في برنامج محدد، اختبر النتيجة في نفس البيئة المطلوبة قبل الاعتماد عليها.",
    [
      "Some legacy institutional forms use XFA rather than conventional AcroForm. Support varies between readers and tools. If a file opens correctly only in a particular application, test the result in that same required environment before relying on it.",
      "Certains anciens formulaires institutionnels utilisent XFA plutôt qu’AcroForm classique. Leur prise en charge varie selon les lecteurs et outils. Si le fichier ne s’ouvre correctement que dans un logiciel précis, testez le résultat dans cet environnement avant de vous y fier.",
      "Algunos formularios institucionales antiguos usan XFA en vez de AcroForm convencional. La compatibilidad varía entre visores y herramientas. Si el archivo solo se abre bien en un programa concreto, prueba el resultado en ese mismo entorno antes de confiar en él."
    ]
  ],
  [
    "مثال تعبئة AcroForm من البداية للنهاية",
    [
      "An end-to-end AcroForm filling example",
      "Exemple de remplissage AcroForm de bout en bout",
      "Ejemplo de rellenado AcroForm de principio a fin"
    ]
  ],
  [
    "ابدأ بأداة فحص حقول PDF، لا بالتخمين من النص الظاهر. قد يظهر الحقل للمستخدم باسم «الاسم الكامل» بينما يكون اسمه الداخلي FullName. صدّر قائمة الحقول إلى JSON، ثم استخدم الاسم الداخلي نفسه عند التعبئة.",
    [
      "Start with the PDF field inspection tool rather than guessing from visible labels. A field may appear as Full name to the user while its internal name is FullName. Export the field list to JSON, then use the exact internal name when filling.",
      "Commencez par l’outil d’inspection des champs PDF plutôt que de deviner depuis les libellés visibles. Un champ affiché comme Nom complet peut avoir FullName pour nom interne. Exportez la liste en JSON, puis utilisez le nom interne exact lors du remplissage.",
      "Empieza con la herramienta de inspección de campos PDF, en vez de adivinar por las etiquetas visibles. Un campo puede aparecer como Nombre completo mientras su nombre interno es FullName. Exporta la lista a JSON y usa el nombre interno exacto al rellenar."
    ]
  ],
  [
    "هذا مثال توضيحي؛ يجب أن تطابق المفاتيح أسماء الحقول الموجودة في ملفك. النصوص تستخدم قيمًا نصية، بينما مربعات الاختيار تحتاج قيمة منطقية أو خيارًا يقبله الحقل. إذا لم تتطابق الأسماء فلن تُملأ الحقول، لذلك افحص JSON الناتج قبل التنفيذ.",
    [
      "This is an illustrative example; keys must match the field names in your file. Text fields take strings, while checkboxes require a boolean or a value accepted by the field. Fields will not be filled if names do not match, so check the JSON before running the operation.",
      "Cet exemple est illustratif ; les clés doivent correspondre aux noms de champs du fichier. Les champs texte utilisent des chaînes, tandis que les cases nécessitent une valeur booléenne ou une option acceptée. Si les noms diffèrent, les champs ne seront pas remplis ; vérifiez donc le JSON avant exécution.",
      "Es un ejemplo ilustrativo; las claves deben coincidir con los nombres de campo de tu archivo. Los textos usan cadenas, mientras las casillas requieren un booleano o valor aceptado. Si los nombres no coinciden, los campos no se rellenarán; revisa el JSON antes de ejecutar."
    ]
  ],
  [
    "متى تختار Flatten؟",
    [
      "When should you choose Flatten?",
      "Quand choisir l’aplatissement ?",
      "¿Cuándo elegir Aplanar?"
    ]
  ],
  [
    "فعّل Flatten بعد مراجعة القيم إذا كنت تريد نسخة نهائية تقل فيها قابلية تعديل الحقول. احتفظ دائمًا بنسخة غير مسطحة للرجوع والتعديل. الأداة تستهدف حقول AcroForm؛ لا تفترض أنها تدعم نماذج XFA الخاصة ببعض الأنظمة الحكومية أو المؤسسية. افتح الناتج في قارئ PDF آخر وتأكد من ظهور النصوص والاختيارات قبل إرساله.",
    [
      "Enable Flatten after reviewing values if you want a final copy with reduced field editability. Always keep an unflattened copy for later reference and editing. The tool targets AcroForm fields; do not assume it supports XFA forms used by some government or institutional systems. Open the result in another PDF reader and verify text and selections before sending.",
      "Activez l’aplatissement après vérification des valeurs si vous souhaitez une copie finale dont les champs sont moins modifiables. Gardez toujours une copie non aplatie pour consultation et édition. L’outil cible AcroForm ; ne supposez pas qu’il prend en charge les formulaires XFA de certains systèmes publics ou institutionnels. Ouvrez le résultat dans un autre lecteur PDF et vérifiez textes et sélections avant envoi.",
      "Activa Aplanar después de revisar valores si quieres una copia final con menor posibilidad de editar campos. Conserva siempre una copia sin aplanar para consultar y editar. La herramienta se dirige a AcroForm; no supongas que admite formularios XFA de algunos sistemas públicos o institucionales. Abre el resultado en otro visor PDF y comprueba textos y selecciones antes de enviarlo."
    ]
  ],
  [
    "احفظ نسخة قبل Flatten.",
    [
      "Save a copy before flattening.",
      "Enregistrez une copie avant l’aplatissement.",
      "Guarda una copia antes de aplanar."
    ]
  ],
  [
    "راجع مربعات الاختيار والقوائم، لا تركز على النص فقط.",
    [
      "Review checkboxes and dropdowns, not just text.",
      "Vérifiez les cases à cocher et listes, pas seulement le texte.",
      "Revisa casillas y listas, no solo el texto."
    ]
  ],
  [
    "لا تفترض أن كل PDF له حقول حتى لو شكله نموذجًا.",
    [
      "Do not assume every PDF has fields just because it looks like a form.",
      "Ne supposez pas que tout PDF possède des champs simplement parce qu’il ressemble à un formulaire.",
      "No supongas que todo PDF tiene campos solo porque parece un formulario."
    ]
  ]
]);
