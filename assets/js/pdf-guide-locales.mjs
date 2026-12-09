// Reviewed translations of PDF compression and merging guide articles.
export const pdfGuidePhrases=new Map([
  [
    "ضغط PDF مع الحفاظ على الوضوح: كيف تختار مستوى الضغط؟",
    [
      "Compress PDF while preserving readability: how to choose the compression level",
      "Compresser un PDF en préservant sa lisibilité : choisir le niveau de compression",
      "Comprimir PDF conservando la legibilidad: cómo elegir el nivel"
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
    "لا يوجد مستوى ضغط واحد مناسب لكل PDF. تقرير نصي مولد من Word يختلف جذريًا عن ملف عبارة عن 80 صورة ممسوحة ضوئيًا. قبل محاولة تصغير الملف، اعرف ما الذي يشغل الحجم: صور عالية الدقة، خطوط مضمّنة، بيانات إضافية، أو صفحات مرسومة بالكامل كصور.",
    [
      "No single compression level suits every PDF. A text report generated in Word differs greatly from a file of 80 scanned images. Before reducing the file, identify what takes up space: high-resolution images, embedded fonts, extra data or pages rendered entirely as images.",
      "Aucun niveau de compression ne convient à tous les PDF. Un rapport textuel créé dans Word diffère fortement d’un fichier de 80 images numérisées. Avant de réduire le fichier, identifiez ce qui occupe de l’espace : images haute résolution, polices incorporées, données supplémentaires ou pages entièrement rasterisées.",
      "No existe un nivel de compresión adecuado para todos los PDF. Un informe de texto generado en Word difiere mucho de un archivo de 80 imágenes escaneadas. Antes de reducirlo, identifica qué ocupa espacio: imágenes de alta resolución, fuentes incrustadas, datos adicionales o páginas convertidas por completo en imágenes."
    ]
  ],
  [
    "لماذا قد لا يتغير الحجم كثيرًا؟",
    [
      "Why might the file size barely change?",
      "Pourquoi la taille peut-elle peu changer ?",
      "¿Por qué puede cambiar poco el tamaño?"
    ]
  ],
  [
    "إذا كان PDF يحتوي أساسًا على نص ومتجهات مضغوطة بالفعل، فلن توجد مساحة كبيرة للتوفير. إعادة ضغطه بقوة قد تنتج فرقًا صغيرًا مع خسارة غير ضرورية في الجودة. على العكس، الملفات الممسوحة عند 300 أو 600 dpi وبألوان كاملة عادةً تملك هامشًا كبيرًا للتقليل.",
    [
      "If a PDF mainly contains already compressed text and vectors, there is little room for savings. Aggressive recompression may yield only a small reduction with needless quality loss. By contrast, full-color scans at 300 or 600 dpi usually offer substantial room for reduction.",
      "Si un PDF contient surtout du texte et des vecteurs déjà compressés, les gains possibles sont faibles. Une recompression agressive peut apporter peu de gain avec une perte de qualité inutile. À l’inverse, les scans couleur à 300 ou 600 dpi offrent généralement une marge importante.",
      "Si el PDF contiene principalmente texto y vectores ya comprimidos, hay poco margen de ahorro. Una recompresión agresiva puede reducir poco el tamaño y perder calidad innecesariamente. En cambio, los escaneos en color a 300 o 600 dpi suelen ofrecer un margen considerable."
    ]
  ],
  [
    "الفرق بين الدقة وجودة JPEG",
    [
      "Resolution versus JPEG quality",
      "Résolution et qualité JPEG",
      "Resolución frente a calidad JPEG"
    ]
  ],
  [
    "الدقة تحدد عدد البكسلات المستخدمة لتمثيل الصفحة، أما جودة JPEG فتحدد مقدار التفاصيل التي يحتفظ بها الضغط داخل تلك البكسلات. تقليل الاثنين معًا يعطي أكبر فرق في الحجم لكنه قد يؤثر على النص الصغير والختم والتوقيع. للمستندات الإدارية، الوضوح أهم من الوصول إلى أصغر رقم ممكن.",
    [
      "Resolution determines the number of pixels representing a page; JPEG quality determines how much detail compression retains within those pixels. Reducing both yields the largest size savings but can affect small text, stamps and signatures. For administrative documents, readability matters more than the smallest possible file.",
      "La résolution détermine le nombre de pixels représentant une page ; la qualité JPEG détermine les détails conservés par la compression. Réduire les deux produit le plus grand gain, mais peut affecter les petits caractères, cachets et signatures. Pour les documents administratifs, la lisibilité prime sur la taille minimale.",
      "La resolución determina el número de píxeles que representan una página; la calidad JPEG determina cuánto detalle conserva la compresión. Reducir ambas ofrece el mayor ahorro, pero puede afectar texto pequeño, sellos y firmas. En documentos administrativos importa más la legibilidad que el tamaño mínimo."
    ]
  ],
  [
    "اختبار بسيط قبل اعتماد النسخة المضغوطة",
    [
      "A simple check before accepting compressed output",
      "Un contrôle simple avant de valider le résultat compressé",
      "Una comprobación antes de aceptar el resultado comprimido"
    ]
  ],
  [
    "افتح صفحة تحتوي أصغر خط في المستند، كبّر إلى 150% أو 200%، واقرأ الأرقام والحروف المتشابهة. ثم راجع صفحة بها شعار أو توقيع. إذا ظهرت حواف متكسرة أو نقاط حول النص، ارجع درجة واحدة في الضغط.",
    [
      "Open a page containing the smallest font, zoom to 150% or 200%, and read similar-looking letters and numbers. Then inspect a page with a logo or signature. If edges become jagged or artifacts appear around text, use a less aggressive setting.",
      "Ouvrez une page contenant les plus petits caractères, zoomez à 150 % ou 200 % et lisez les lettres et chiffres similaires. Examinez ensuite une page avec un logo ou une signature. Si les contours deviennent irréguliers ou que des artefacts apparaissent autour du texte, réduisez la compression.",
      "Abre una página con la fuente más pequeña, amplía al 150% o 200% y lee letras y números parecidos. Revisa después una página con logotipo o firma. Si aparecen bordes dentados o artefactos alrededor del texto, usa un ajuste menos agresivo."
    ]
  ],
  [
    "متى تستخدم تقسيم الملف بدل الضغط؟",
    [
      "When should you split rather than compress?",
      "Quand diviser plutôt que compresser ?",
      "¿Cuándo dividir en lugar de comprimir?"
    ]
  ],
  [
    "بعض البوابات تفرض حدًا مثل 5 أو 10 ميجابايت. إذا كان الملف بعد ضغط معقول لا يزال أكبر من الحد، تقسيمه إلى جزأين قد يحافظ على الجودة أفضل من ضغط عنيف. تأكد فقط أن الجهة المستلمة تقبل أكثر من مرفق.",
    [
      "Some portals impose limits such as 5 or 10 MB. If reasonable compression still exceeds the limit, splitting the file into two parts may preserve quality better than aggressive compression. Check that the recipient accepts multiple attachments.",
      "Certains portails imposent des limites de 5 ou 10 Mo. Si une compression raisonnable ne suffit pas, diviser le fichier en deux peut mieux préserver la qualité qu’une compression agressive. Vérifiez que le destinataire accepte plusieurs pièces jointes.",
      "Algunos portales imponen límites de 5 o 10 MB. Si una compresión razonable no basta, dividir el archivo en dos puede conservar mejor la calidad que comprimir agresivamente. Comprueba que el destinatario acepte varios adjuntos."
    ]
  ],
  [
    "سيناريوهات واقعية",
    [
      "Real-world scenarios",
      "Situations concrètes",
      "Situaciones reales"
    ]
  ],
  [
    "فاتورة إلكترونية تحتوي نصًا فقط قد لا تنخفض إلا قليلًا. ملف صور هاتف لثمانين صفحة قد ينخفض بشكل واضح بعد إعادة ترميز الصور. ملف هندسي يحتوي رسومات vector قد يكون صغيرًا أصلًا رغم كثافة التفاصيل؛ لا تحكم على قابلية الضغط من عدد الصفحات وحده.",
    [
      "A text-only electronic invoice may shrink very little. An 80-page file of phone photos may shrink substantially after re-encoding. An engineering PDF with vector drawings may already be small despite its detail; page count alone does not determine compressibility.",
      "Une facture électronique textuelle peut peu diminuer. Un fichier de 80 pages de photos de téléphone peut fortement diminuer après réencodage. Un PDF technique contenant des dessins vectoriels peut déjà être compact malgré ses détails ; le nombre de pages ne suffit pas pour juger.",
      "Una factura electrónica de texto puede reducirse muy poco. Un archivo de 80 páginas de fotos puede reducirse mucho al recodificarlas. Un PDF técnico con dibujos vectoriales puede ser pequeño pese a sus detalles; el número de páginas no basta para juzgar."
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
    "احتفظ بنسخة أصلية عالية الجودة للأرشيف، واستخدم النسخة المضغوطة للمشاركة فقط.",
    [
      "Keep a high-quality original for archival purposes; use the compressed copy for sharing only.",
      "Conservez un original de haute qualité pour les archives ; utilisez la copie compressée uniquement pour le partage.",
      "Conserva un original de alta calidad para archivar; usa la copia comprimida solo para compartir."
    ]
  ],
  [
    "لا تضغط ملفًا مضغوطًا مرات متعددة؛ الخسارة قد تتراكم.",
    [
      "Do not repeatedly compress an already compressed file; losses can accumulate.",
      "Ne recompressez pas plusieurs fois un fichier déjà compressé ; les pertes peuvent s’accumuler.",
      "No comprimas repetidamente un archivo ya comprimido; las pérdidas pueden acumularse."
    ]
  ],
  [
    "قارن الحجم قبل وبعد، لكن اجعل صلاحية القراءة هي معيار النجاح الأول.",
    [
      "Compare sizes before and after, but prioritize readability as the main success criterion.",
      "Comparez les tailles avant et après, mais privilégiez la lisibilité comme critère principal de réussite.",
      "Compara tamaños antes y después, pero prioriza la legibilidad como criterio de éxito."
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
    "اختر معالجة الملف حسب نوع محتواه",
    [
      "Choose processing according to file content",
      "Choisir le traitement selon le contenu",
      "Elegir el procesamiento según el contenido"
    ]
  ],
  [
    "PDF نصي من Word أو Excel",
    [
      "Text PDF from Word or Excel",
      "PDF textuel issu de Word ou Excel",
      "PDF de texto procedente de Word o Excel"
    ]
  ],
  [
    "ابدأ بالضغط المحافظ. إذا لم يتغير الحجم تقريبًا، فقد تكون الموارد مضغوطة أصلًا. لا تحوّل الصفحات كلها إلى صور لمجرد إجبار الحجم على الانخفاض؛ ستفقد عادة إمكانية تحديد النص.",
    [
      "Start with conservative compression. If the size barely changes, resources may already be compressed. Do not rasterize every page just to force a smaller file; selectable text will usually be lost.",
      "Commencez par une compression prudente. Si la taille change peu, les ressources sont peut-être déjà compressées. Ne rasterisez pas toutes les pages uniquement pour réduire le fichier ; le texte sélectionnable sera généralement perdu.",
      "Empieza con compresión moderada. Si apenas cambia el tamaño, los recursos pueden estar ya comprimidos. No rasterices todas las páginas solo para reducir el tamaño; normalmente perderás el texto seleccionable."
    ]
  ],
  [
    "PDF من ماسح ضوئي",
    [
      "Scanned PDF",
      "PDF numérisé",
      "PDF escaneado"
    ]
  ],
  [
    "جرّب إعدادًا متوسطًا على نسخة، ثم راجع النقاط في الحروف العربية والأرقام المتشابهة والأختام. الصورة الواضحة عند عرض الصفحة بكامل حجم الشاشة قد تصبح غير مقروءة عند تكبيرها.",
    [
      "Try a medium setting on a copy, then inspect Arabic letter dots, similar-looking numbers and stamps. An image that looks clear when fitted to the screen may become unreadable when zoomed in.",
      "Essayez un réglage moyen sur une copie, puis vérifiez les points des lettres arabes, les chiffres similaires et les cachets. Une image nette à l’échelle de l’écran peut devenir illisible au zoom.",
      "Prueba un ajuste medio en una copia y revisa puntos de letras árabes, números parecidos y sellos. Una imagen clara al ajustarla a pantalla puede resultar ilegible al ampliarla."
    ]
  ],
  [
    "PDF فيه رسوم أو مخططات",
    [
      "PDF with illustrations or diagrams",
      "PDF contenant des illustrations ou schémas",
      "PDF con ilustraciones o diagramas"
    ]
  ],
  [
    "افحص الخطوط الدقيقة والرموز والأسهم بعد الضغط، وليس حجم الملف وحده. المخططات المتجهية قد تتأثر إذا تحولت الصفحة إلى صورة.",
    [
      "Inspect thin lines, symbols and arrows after compression, not just file size. Vector diagrams may be affected if pages are rasterized.",
      "Vérifiez les traits fins, symboles et flèches après compression, pas seulement la taille. Les schémas vectoriels peuvent être affectés par la rasterisation des pages.",
      "Revisa líneas finas, símbolos y flechas después de comprimir, no solo el tamaño. Los diagramas vectoriales pueden verse afectados al rasterizar páginas."
    ]
  ],
  [
    "اختبار قبول بسيط",
    [
      "A simple acceptance test",
      "Un test d’acceptation simple",
      "Una prueba de aceptación sencilla"
    ]
  ],
  [
    "قبل إرسال الناتج، سجّل ثلاثة أشياء: حجم الملف الأصلي، حجم الناتج، وهل ظل أصغر نص قابلًا للقراءة والتحديد إذا كان كذلك أصلًا؟ إذا فشل شرط القراءة، ارجع إلى الإعداد الأخف أو احتفظ بالأصل.",
    [
      "Before sending the output, record three things: original size, output size, and whether the smallest text remains readable and selectable if it originally was. If readability fails, use a gentler setting or retain the original.",
      "Avant l’envoi, notez trois éléments : taille d’origine, taille du résultat et lisibilité et sélection des plus petits caractères s’ils étaient sélectionnables. Si la lisibilité échoue, réduisez la compression ou conservez l’original.",
      "Antes de enviar, registra tres datos: tamaño original, tamaño resultante y si el texto más pequeño sigue legible y seleccionable cuando lo era originalmente. Si falla la legibilidad, usa un ajuste más suave o conserva el original."
    ]
  ],
  [
    "لا تعتبر الأداة ملزمة بإنتاج حجم أصغر في كل حالة؛ بعض الملفات مضغوطة أصلًا، وقد تعيد الأداة خطأ واضحًا بدل تسليم ملف أكبر على أنه نجاح.",
    [
      "Do not expect the tool to produce a smaller file in every case. Some files are already compressed, and the tool may report a clear error rather than present a larger file as a success.",
      "N’attendez pas un fichier plus petit dans tous les cas. Certains fichiers sont déjà compressés ; l’outil peut signaler une erreur claire plutôt que présenter un fichier plus volumineux comme une réussite.",
      "No esperes un archivo menor en todos los casos. Algunos ya están comprimidos; la herramienta puede mostrar un error claro en lugar de presentar un archivo mayor como un éxito."
    ]
  ],
  [
    "ضغط PDF",
    [
      "Compress PDF",
      "Compresser un PDF",
      "Comprimir PDF"
    ]
  ],
  [
    "تقسيم PDF",
    [
      "Split PDF",
      "Diviser un PDF",
      "Dividir PDF"
    ]
  ],
  [
    "معلومات PDF",
    [
      "PDF information",
      "Informations PDF",
      "Información PDF"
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
    "دمج ملفات PDF بدون أخطاء: ترتيب الصفحات وفحص النتيجة",
    [
      "Merge PDFs without errors: page order and output checks",
      "Fusionner des PDF sans erreur : ordre des pages et vérification",
      "Unir PDF sin errores: orden de páginas y revisión"
    ]
  ],
  [
    "دمج PDF يبدو عملية بسيطة، لكن الخطأ الأكثر شيوعًا ليس في الدمج نفسه بل في ترتيب الملفات والصفحات. عند تجهيز عقد مع ملاحقه أو تقرير بفصول منفصلة، صفحة واحدة في موضع خاطئ قد تجعل المستند كله مربكًا. هذا الدليل يركز على طريقة عمل يمكن مراجعتها بسهولة قبل مشاركة النسخة النهائية.",
    [
      "Merging PDFs seems simple, but the most common error is not the merge itself; it is file and page order. When preparing a contract with appendices or a report in separate chapters, one misplaced page can confuse the entire document. This guide focuses on a workflow that is easy to verify before sharing the final copy.",
      "La fusion de PDF paraît simple, mais l’erreur la plus fréquente concerne l’ordre des fichiers et des pages. Dans un contrat avec annexes ou un rapport en chapitres distincts, une seule page mal placée peut rendre le document confus. Ce guide privilégie une méthode facile à vérifier avant partage.",
      "Unir PDF parece sencillo, pero el error más frecuente no está en la unión, sino en el orden de archivos y páginas. Al preparar un contrato con anexos o un informe por capítulos, una página mal colocada puede confundir todo el documento. Esta guía propone un flujo fácil de revisar antes de compartir."
    ]
  ],
  [
    "ابدأ بالترتيب قبل الضغط على زر الدمج",
    [
      "Organize before clicking Merge",
      "Organiser avant de cliquer sur Fusionner",
      "Ordenar antes de pulsar Unir"
    ]
  ],
  [
    "سمِّ الملفات مؤقتًا بترقيم واضح مثل 01-cover و02-report و03-appendix. افتح الصفحة الأولى والأخيرة من كل ملف وتأكد أن النسخة التي اخترتها هي الأحدث. لو كانت الملفات ناتجة من ماسح ضوئي، راقب وجود صفحات مقلوبة أو فارغة قبل الجمع؛ إصلاحها بعد الدمج أصعب من إصلاحها وهي ما زالت منفصلة.",
    [
      "Temporarily name files with clear numbering such as 01-cover, 02-report and 03-appendix. Open the first and last page of each file and confirm you selected the latest version. For scanned files, check for upside-down or blank pages before merging; they are easier to fix while separate.",
      "Nommez temporairement les fichiers avec une numérotation claire : 01-cover, 02-report, 03-appendix. Ouvrez la première et la dernière page de chaque fichier et vérifiez la version. Pour les scans, repérez les pages retournées ou blanches avant la fusion ; elles sont plus faciles à corriger séparément.",
      "Nombra temporalmente los archivos con numeración clara, como 01-cover, 02-report y 03-appendix. Abre la primera y última página de cada archivo y confirma que elegiste la versión más reciente. En escaneos, detecta páginas invertidas o vacías antes de unir; es más fácil corregirlas por separado."
    ]
  ],
  [
    "ماذا يحدث عندما تختلف أحجام الصفحات؟",
    [
      "What happens when page sizes differ?",
      "Que se passe-t-il si les formats diffèrent ?",
      "¿Qué ocurre si los tamaños de página difieren?"
    ]
  ],
  [
    "ملف PDF يستطيع احتواء صفحات A4 وLetter وصفحات أفقية في نفس المستند. الدمج الصحيح لا يحتاج إلى تمديد كل الصفحات إلى حجم واحد. لذلك لا تعتبر اختلاف الإطار الأبيض بين صفحتين خطأ تلقائيًا. يصبح الأمر مشكلة فقط إذا كان هدفك الطباعة الموحدة؛ عندها راجع إعدادات الطباعة أو استخدم أداة تغيير الحجم كخطوة مستقلة بدل تشويه الصفحات أثناء الدمج.",
    [
      "A PDF can contain A4, Letter and landscape pages in the same document. Correct merging does not require stretching them to one size. Different white margins are not automatically errors. For uniform printing, review print settings or use resizing as a separate step rather than distorting pages during merging.",
      "Un PDF peut contenir des pages A4, Letter et paysage. Une fusion correcte n’exige pas de les étirer au même format. Des marges blanches différentes ne sont pas automatiquement une erreur. Pour une impression uniforme, vérifiez les réglages d’impression ou redimensionnez séparément plutôt que de déformer les pages lors de la fusion.",
      "Un PDF puede contener páginas A4, Letter y horizontales. Una unión correcta no requiere estirarlas al mismo tamaño. Márgenes blancos diferentes no son necesariamente errores. Para imprimir uniformemente, revisa los ajustes de impresión o cambia el tamaño por separado en vez de deformar páginas al unirlas."
    ]
  ],
  [
    "طريقة مراجعة ملف طويل بسرعة",
    [
      "How to quickly review a long file",
      "Vérifier rapidement un long fichier",
      "Cómo revisar rápidamente un archivo largo"
    ]
  ],
  [
    "بعد إنشاء الملف النهائي، لا تحتاج إلى قراءة مئات الصفحات من البداية. افحص نقاط الانتقال: آخر صفحة من الملف الأول، أول صفحة من الثاني، وهكذا. ثم راجع عدد الصفحات الإجمالي. إذا كانت الملفات الأصلية 12 و8 و5 صفحات، يجب أن يكون الناتج 25 صفحة ما لم تكن قد حذفت شيئًا عمدًا.",
    [
      "After merging, you need not reread hundreds of pages. Inspect transition points: the last page of the first file, the first of the second, and so on. Then check the total page count. If the originals have 12, 8 and 5 pages, the output should have 25 unless you intentionally removed pages.",
      "Après fusion, inutile de relire des centaines de pages. Vérifiez les transitions : dernière page du premier fichier, première du deuxième, etc. Contrôlez ensuite le total. Si les originaux comptent 12, 8 et 5 pages, le résultat doit en contenir 25, sauf suppression volontaire.",
      "Tras unir, no necesitas releer cientos de páginas. Revisa las transiciones: última página del primer archivo, primera del segundo, etc. Comprueba el total. Si los originales tienen 12, 8 y 5 páginas, el resultado debe tener 25 salvo eliminación intencionada."
    ]
  ],
  [
    "متى لا يكون الدمج هو الحل؟",
    [
      "When is merging not the solution?",
      "Quand la fusion n’est-elle pas la solution ?",
      "¿Cuándo unir no es la solución?"
    ]
  ],
  [
    "إذا كنت تريد فقط إرسال ثلاث مرفقات معًا دون تغييرها، قد يكون ملف ZIP أوضح ويحافظ على استقلال كل مستند. وإذا كانت الملفات نسخًا مختلفة من نفس التقرير، الدمج قد يخلق نسخة مربكة بدل توحيدها. في هذه الحالة قارن النسخ أولًا وحدد النسخة النهائية.",
    [
      "If you only want to send three attachments together without changing them, a ZIP may be clearer and preserve each document independently. If files are different versions of one report, merging may create confusion rather than unify them. Compare versions and choose the final one first.",
      "Pour envoyer trois pièces jointes ensemble sans les modifier, un ZIP peut être plus clair et préserver chaque document. Si les fichiers sont des versions d’un même rapport, les fusionner peut créer de la confusion. Comparez d’abord les versions et choisissez la version finale.",
      "Si solo quieres enviar tres adjuntos juntos sin cambiarlos, un ZIP puede ser más claro y conservar cada documento independiente. Si son versiones del mismo informe, unirlas puede crear confusión. Compara primero las versiones y elige la definitiva."
    ]
  ],
  [
    "مثال عملي",
    [
      "Practical example",
      "Exemple pratique",
      "Ejemplo práctico"
    ]
  ],
  [
    "افترض أن لديك فاتورة من صفحتين، كشف تسليم من صفحة واحدة، وصور إثبات محفوظة كـPDF من أربع صفحات. الترتيب المنطقي هو الفاتورة ثم كشف التسليم ثم الإثباتات. بعد الدمج افحص الصفحات 2 و3 تحديدًا للتأكد أن الانتقال بين الفاتورة والكشف صحيح، ثم الصفحتين 3 و4 قبل الإرسال.",
    [
      "Suppose you have a two-page invoice, a one-page delivery note and four pages of evidence saved as PDF. The logical order is invoice, delivery note, evidence. After merging, inspect pages 2 and 3 to verify the invoice-to-note transition, then pages 3 and 4 before sending.",
      "Supposons une facture de deux pages, un bon de livraison d’une page et quatre pages de justificatifs en PDF. L’ordre logique est facture, bon de livraison, justificatifs. Après fusion, vérifiez les pages 2 et 3, puis 3 et 4 avant l’envoi.",
      "Supón una factura de dos páginas, un albarán de una página y cuatro páginas de pruebas en PDF. El orden lógico es factura, albarán y pruebas. Tras unir, revisa páginas 2 y 3 para comprobar la transición y después 3 y 4 antes de enviar."
    ]
  ],
  [
    "احتفظ بالملفات الأصلية حتى بعد التأكد من النسخة المدمجة.",
    [
      "Keep the original files even after verifying the merged copy.",
      "Conservez les fichiers originaux même après vérification de la copie fusionnée.",
      "Conserva los archivos originales incluso después de verificar la copia unida."
    ]
  ],
  [
    "لا تعتمد على أسماء الملفات وحدها؛ افتحها لأن اسم FINAL قد لا يعني أنها آخر نسخة فعلًا.",
    [
      "Do not rely on filenames alone; open files because a name such as FINAL may not identify the latest version.",
      "Ne vous fiez pas uniquement aux noms ; ouvrez les fichiers, car FINAL ne désigne pas toujours la dernière version.",
      "No confíes solo en los nombres; abre los archivos porque FINAL puede no indicar la última versión."
    ]
  ],
  [
    "إذا كان المستند رسميًا، راجع bookmarks والتوقيعات الرقمية لأن الدمج قد يغير بعض خصائصها.",
    [
      "For official documents, review bookmarks and digital signatures, as merging can alter some properties.",
      "Pour les documents officiels, vérifiez les signets et signatures numériques, car la fusion peut modifier certaines propriétés.",
      "Para documentos oficiales, revisa marcadores y firmas digitales, pues la unión puede alterar algunas propiedades."
    ]
  ],
  [
    "اختبار استلام: ثلاث ملفات لها 7 صفحات",
    [
      "Acceptance test: three files totaling seven pages",
      "Test de réception : trois fichiers, sept pages",
      "Prueba de aceptación: tres archivos, siete páginas"
    ]
  ],
  [
    "عند جمع فاتورة من صفحتين وكشف تسليم من صفحة واحدة وإثباتات من أربع صفحات، لا يكفي التأكد من أن الملف الجديد يفتح. اجعل جدول المراجعة مرتبطًا بترتيب المحتوى الأصلي:",
    [
      "When combining a two-page invoice, one-page delivery note and four pages of evidence, opening the output is not enough. Base your review on the original content order:",
      "Pour réunir une facture de deux pages, un bon de livraison d’une page et quatre pages de justificatifs, ouvrir le résultat ne suffit pas. Basez le contrôle sur l’ordre du contenu original :",
      "Al unir una factura de dos páginas, un albarán de una página y cuatro páginas de pruebas, no basta con abrir el resultado. Basa la revisión en el orden original:"
    ]
  ],
  [
    "الصفحتان",
    [
      "Pages",
      "Pages",
      "Páginas"
    ]
  ],
  [
    ": الفاتورة؛ قارنهما بمصدرهما، خاصة الإجمالي والتاريخ.",
    [
      ": invoice; compare with the source, especially the total and date.",
      ": facture ; comparez à l’original, notamment le total et la date.",
      ": factura; compara con el original, sobre todo el total y la fecha."
    ]
  ],
  [
    "الصفحة",
    [
      "Page",
      "Page",
      "Página"
    ]
  ],
  [
    ": كشف التسليم؛ لو ظهرت صورة من الإثباتات هنا فالترتيب غير صحيح.",
    [
      ": delivery note; if evidence appears here, the order is incorrect.",
      ": bon de livraison ; si un justificatif apparaît ici, l’ordre est incorrect.",
      ": albarán; si aparece una prueba aquí, el orden es incorrecto."
    ]
  ],
  [
    "الصفحات",
    [
      "Pages",
      "Pages",
      "Páginas"
    ]
  ],
  [
    ": الإثباتات؛ افحص أولها وآخرها.",
    [
      ": evidence; inspect the first and last pages.",
      ": justificatifs ; vérifiez la première et la dernière page.",
      ": pruebas; revisa la primera y última página."
    ]
  ],
  [
    "استثناء مهم:",
    [
      "Important exception:",
      "Exception importante :",
      "Excepción importante:"
    ]
  ],
  [
    "إذا احتوى أي مصدر على توقيع رقمي، فقد تتأثر صلاحية التوقيع بإعادة حفظ الملف أو نسخ صفحاته إلى مستند جديد. احتفظ بالمستند الموقّع الأصلي إذا كان إثباتًا قانونيًا أو إداريًا.",
    [
      "If a source includes a digital signature, resaving or copying its pages into a new document may affect signature validity. Keep the signed original if it serves as legal or administrative evidence.",
      "Si une source contient une signature numérique, le réenregistrement ou la copie des pages dans un nouveau document peut affecter sa validité. Conservez l’original signé s’il sert de preuve juridique ou administrative.",
      "Si un original contiene firma digital, volver a guardarlo o copiar páginas a otro documento puede afectar su validez. Conserva el original firmado si sirve como prueba legal o administrativa."
    ]
  ],
  [
    "للمستندات الطويلة طبّق الفكرة نفسها على حدود كل ملف: إذا انتهى الأول عند الصفحة 12، افحص 12 و13 معًا بدل قراءة كل الصفحات دون خطة. وتحقق أن مجموع الصفحات يساوي الناتج إلا إذا حذفت صفحات عمدًا.",
    [
      "For long documents, apply the same approach to each file boundary. If the first ends on page 12, inspect 12 and 13 together rather than reading every page without a plan. Verify that the total page count matches unless pages were intentionally removed.",
      "Pour les longs documents, appliquez cette méthode à chaque transition. Si le premier se termine page 12, vérifiez les pages 12 et 13 ensemble plutôt que de tout relire sans plan. Vérifiez le total sauf suppression volontaire.",
      "En documentos largos, aplica lo mismo a cada transición. Si el primero termina en la página 12, revisa 12 y 13 juntas en lugar de leer todo sin plan. Comprueba el total salvo eliminación intencionada."
    ]
  ],
  [
    "دمج PDF",
    [
      "Merge PDF",
      "Fusionner des PDF",
      "Unir PDF"
    ]
  ],
  [
    "ترتيب الصفحات",
    [
      "Reorder pages",
      "Réorganiser les pages",
      "Reordenar páginas"
    ]
  ],
  [
    "حذف صفحات",
    [
      "Delete pages",
      "Supprimer des pages",
      "Eliminar páginas"
    ]
  ],
  [
    "ضغط PDF بدون فقدان الوضوح | DocMivo",
    [
      "Compress PDF while preserving readability | DocMivo",
      "Compresser un PDF en préservant sa lisibilité | DocMivo",
      "Comprimir PDF conservando legibilidad | DocMivo"
    ]
  ],
  [
    "دمج PDF: ترتيب الصفحات وفحص النتيجة | DocMivo",
    [
      "Merge PDF: page order and checks | DocMivo",
      "Fusionner PDF : ordre et vérification | DocMivo",
      "Unir PDF: orden y revisión | DocMivo"
    ]
  ]
]);
