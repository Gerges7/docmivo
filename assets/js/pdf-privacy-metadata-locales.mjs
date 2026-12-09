// Exact static phrases from CI localization inventory for metadata/privacy guides and removal tool.
export const privacyMetadataPhrases=new Map([
  [
    "PDF قد يحمل معلومات عن المستند خارج النص المرئي: عنوان، مؤلف، موضوع، كلمات مفتاحية، وأحيانًا تواريخ أو بيانات أضافها البرنامج الذي أنشأ الملف. هذه البيانات مفيدة للأرشفة، لكنها قد تكون غير مناسبة عند مشاركة نسخة خارجية.",
    [
      "A PDF may contain information beyond its visible text: title, author, subject, keywords, and sometimes dates or data added by the software that created it. This information helps with archiving but may be unsuitable for an external copy.",
      "Un PDF peut contenir des informations au-delà du texte visible : titre, auteur, sujet, mots-clés, parfois dates ou données ajoutées par le logiciel de création. Ces informations facilitent l’archivage mais peuvent être inadaptées à un partage externe.",
      "Un PDF puede contener información fuera del texto visible: título, autor, asunto, palabras clave y, a veces, fechas o datos añadidos por el programa que lo creó. Esta información ayuda a archivar, pero puede no ser adecuada para compartir una copia externa."
    ]
  ],
  [
    "أين تأتي metadata؟",
    [
      "Where does metadata come from?",
      "D’où viennent les métadonnées ?",
      "¿De dónde proceden los metadatos?"
    ]
  ],
  [
    "عند تصدير Word أو برنامج تحرير إلى PDF، قد تنتقل خصائص المستند تلقائيًا. اسم المستخدم في البرنامج يمكن أن يصبح Author، وعنوان الملف قد يصبح Title. لذلك ملف يبدو نظيفًا بصريًا قد يحمل معلومات إضافية.",
    [
      "When exporting from Word or another editor to PDF, document properties may transfer automatically. The software username can become Author, and the file title can become Title. A visually clean file may therefore contain additional information.",
      "Lors d’un export depuis Word ou un autre éditeur vers PDF, les propriétés du document peuvent être transférées automatiquement. Le nom d’utilisateur du logiciel peut devenir Author et le titre du fichier, Title. Un fichier visuellement propre peut donc contenir des informations supplémentaires.",
      "Al exportar desde Word u otro editor a PDF, las propiedades pueden transferirse automáticamente. El nombre de usuario del programa puede pasar a Author y el título del archivo a Title. Por tanto, un archivo visualmente limpio puede contener información adicional."
    ]
  ],
  [
    "متى نحتفظ بها؟",
    [
      "When should we keep it?",
      "Quand la conserver ?",
      "¿Cuándo conservarlos?"
    ]
  ],
  [
    "في مكتبة أو أرشيف، Title وAuthor وKeywords تجعل البحث والتنظيم أفضل. حذف كل شيء ليس دائمًا هدفًا. السؤال الصحيح: هل هذه البيانات مفيدة للمستلم ومناسبة للمشاركة؟",
    [
      "In a library or archive, Title, Author and Keywords improve search and organization. Removing everything is not always the goal. Ask whether the information is useful to the recipient and appropriate to share.",
      "Dans une bibliothèque ou des archives, Title, Author et Keywords améliorent la recherche et le classement. Tout supprimer n’est pas toujours souhaitable. Demandez-vous si ces informations sont utiles au destinataire et adaptées au partage.",
      "En una biblioteca o archivo, Title, Author y Keywords mejoran la búsqueda y organización. Eliminar todo no siempre es el objetivo. Pregúntate si los datos son útiles para el destinatario y adecuados para compartir."
    ]
  ],
  [
    "متى نحذفها؟",
    [
      "When should we remove it?",
      "Quand la supprimer ?",
      "¿Cuándo eliminarlos?"
    ]
  ],
  [
    "عند مشاركة قالب أو مستند عام، قد لا تريد اسم محرر داخلي أو موضوع مشروع قديم. إزالة metadata قبل النشر العام خطوة بسيطة تقلل التسريب غير المقصود.",
    [
      "When sharing a template or public document, you may not want an internal editor's name or an old project subject included. Removing metadata before publication is a simple way to reduce unintended disclosure.",
      "Lors du partage d’un modèle ou document public, vous pouvez souhaiter retirer le nom d’un éditeur interne ou le sujet d’un ancien projet. Supprimer les métadonnées avant publication réduit simplement les divulgations involontaires.",
      "Al compartir una plantilla o documento público, quizá no quieras incluir el nombre de un editor interno o el asunto de un proyecto antiguo. Eliminar metadatos antes de publicar reduce las divulgaciones accidentales."
    ]
  ],
  [
    "ما الذي لا تزيله؟",
    [
      "What does it not remove?",
      "Que ne supprime-t-elle pas ?",
      "¿Qué no elimina?"
    ]
  ],
  [
    "حذف metadata لا يمسح اسمًا مكتوبًا داخل الصفحة، ولا يزيل التعليقات أو المرفقات أو طبقة OCR تلقائيًا. الخصوصية الشاملة تحتاج فحص هذه العناصر بشكل منفصل.",
    [
      "Metadata removal does not erase a name written on the page or automatically remove comments, attachments or an OCR layer. Comprehensive privacy review requires inspecting these elements separately.",
      "La suppression des métadonnées n’efface pas un nom écrit sur la page et ne retire pas automatiquement commentaires, pièces jointes ou couche OCR. Une vérification complète de la confidentialité exige d’inspecter ces éléments séparément.",
      "Eliminar metadatos no borra un nombre escrito en la página ni elimina automáticamente comentarios, adjuntos o la capa OCR. Una revisión completa de privacidad requiere inspeccionar estos elementos por separado."
    ]
  ],
  [
    "تعديل بدل الحذف",
    [
      "Edit instead of removing",
      "Modifier plutôt que supprimer",
      "Editar en lugar de eliminar"
    ]
  ],
  [
    "أحيانًا الأفضل كتابة Title صحيح وAuthor مؤسسي بدل ترك بيانات قديمة. هذا يحسن ظهور الملف في أنظمة الأرشفة وقارئات PDF.",
    [
      "Sometimes it is better to set an accurate Title and an institutional Author rather than retain outdated data. This improves how the file appears in archives and PDF readers.",
      "Il est parfois préférable de définir un Title exact et un Author institutionnel plutôt que de conserver des données obsolètes. Cela améliore l’affichage dans les systèmes d’archivage et lecteurs PDF.",
      "A veces conviene establecer un Title correcto y un Author institucional en vez de conservar datos antiguos. Así mejora la presentación en sistemas de archivo y lectores PDF."
    ]
  ],
  [
    "الحقول التي يجب مراجعتها بعد الحذف",
    [
      "Fields to review after removal",
      "Champs à vérifier après suppression",
      "Campos que revisar tras eliminar"
    ]
  ],
  [
    "أداة إزالة البيانات الوصفية في DocMivo تعيد حفظ الملف بعد تصفير الحقول الأساسية التالية:",
    [
      "DocMivo's metadata removal tool resaves the file after clearing these basic fields:",
      "L’outil de suppression des métadonnées de DocMivo réenregistre le fichier après avoir vidé les champs de base suivants :",
      "La herramienta de eliminación de metadatos de DocMivo vuelve a guardar el archivo tras vaciar estos campos básicos:"
    ]
  ],
  [
    "Title وSubject:",
    [
      "Title and Subject:",
      "Title et Subject :",
      "Title y Subject:"
    ]
  ],
  [
    "عنوان المستند وموضوعه.",
    [
      "Document title and subject.",
      "Titre et sujet du document.",
      "Título y asunto del documento."
    ]
  ],
  [
    "Author وKeywords:",
    [
      "Author and Keywords:",
      "Author et Keywords :",
      "Author y Keywords:"
    ]
  ],
  [
    "اسم المؤلف والكلمات المفتاحية.",
    [
      "Author name and keywords.",
      "Nom de l’auteur et mots-clés.",
      "Nombre del autor y palabras clave."
    ]
  ],
  [
    "Creator وProducer:",
    [
      "Creator and Producer:",
      "Creator et Producer :",
      "Creator y Producer:"
    ]
  ],
  [
    "البرنامج الذي أنشأ الملف أو أنتج نسخة PDF.",
    [
      "The software that created the file or produced the PDF.",
      "Le logiciel qui a créé le fichier ou produit le PDF.",
      "El programa que creó el archivo o produjo el PDF."
    ]
  ],
  [
    "بعد تنزيل metadata-removed.pdf افتحه بأداة معلومات PDF وقارن هذه الحقول بالأصل. قد تعرض بعض برامج القراءة القيم الفارغة على شكل شرطة أو تترك حقلًا غير متاح، لذلك افحص أكثر من قارئ إذا كانت المشاركة حساسة.",
    [
      "After downloading metadata-removed.pdf, open it with a PDF information tool and compare these fields with the original. Some readers display empty values as a dash or leave a field unavailable; check multiple readers for sensitive sharing.",
      "Après avoir téléchargé metadata-removed.pdf, ouvrez-le avec un outil d’informations PDF et comparez les champs à l’original. Certains lecteurs affichent les valeurs vides sous forme de tiret ou indiquent un champ indisponible ; utilisez plusieurs lecteurs pour un partage sensible.",
      "Tras descargar metadata-removed.pdf, ábrelo con una herramienta de información PDF y compara los campos con el original. Algunos lectores muestran valores vacíos como un guion o dejan un campo no disponible; consulta varios lectores si el contenido es sensible."
    ]
  ],
  [
    "ما الذي يبقى خارج نطاق الأداة؟",
    [
      "What remains outside the tool's scope?",
      "Qu’est-ce qui reste hors du périmètre de l’outil ?",
      "¿Qué queda fuera del alcance de la herramienta?"
    ]
  ],
  [
    "إزالة هذه الحقول لا تمحو اسمًا مكتوبًا داخل الصفحة، ولا تنفذ Redaction للنص أو الصور، ولا تضمن حذف التعليقات والمرفقات والروابط وحقول النماذج أو كل البيانات الموجودة داخل الصور. إذا كان المطلوب إزالة رقم هوية أو توقيع ظاهر، غطِّه بتنقيح حقيقي ثم تحقق من عدم إمكانية تحديده أو نسخه. لا تعتبر حذف Metadata وحده فحصًا أمنيًا شاملًا.",
    [
      "Clearing these fields does not erase a name written on a page, redact text or images, or guarantee removal of comments, attachments, links, form fields or all embedded image data. To remove a visible ID number or signature, use genuine redaction, then verify that it cannot be selected or copied. Metadata removal alone is not a comprehensive security check.",
      "Vider ces champs n’efface pas un nom inscrit sur une page, ne caviarde ni texte ni image et ne garantit pas la suppression des commentaires, pièces jointes, liens, champs de formulaire ou de toutes les données d’image. Pour retirer un numéro d’identité ou une signature visible, utilisez un caviardage réel, puis vérifiez que le contenu n’est ni sélectionnable ni copiable. La suppression des métadonnées seule n’est pas un contrôle de sécurité complet.",
      "Vaciar estos campos no borra un nombre escrito en una página, no censura texto ni imágenes y no garantiza eliminar comentarios, adjuntos, enlaces, campos de formulario o todos los datos de imágenes incrustadas. Para retirar un número de identidad o una firma visible, usa una redacción segura real y verifica que no se pueda seleccionar ni copiar. Eliminar metadatos por sí solo no es una comprobación integral de seguridad."
    ]
  ],
  [
    "افحص الخصائص قبل نشر PDF عام.",
    [
      "Inspect properties before publishing a public PDF.",
      "Vérifiez les propriétés avant de publier un PDF public.",
      "Revisa las propiedades antes de publicar un PDF."
    ]
  ],
  [
    "لا تعتمد على حذف metadata كوسيلة redaction.",
    [
      "Do not rely on metadata removal as redaction.",
      "Ne comptez pas sur la suppression des métadonnées pour caviarder le contenu.",
      "No confíes en eliminar metadatos como método de redacción segura."
    ]
  ],
  [
    "استخدم بيانات وصفية صحيحة عندما تكون مفيدة للأرشفة.",
    [
      "Use accurate metadata when it helps archiving.",
      "Utilisez des métadonnées exactes lorsqu’elles facilitent l’archivage.",
      "Usa metadatos correctos cuando ayuden al archivo."
    ]
  ],
  [
    "تعديل Metadata",
    [
      "Edit metadata",
      "Modifier les métadonnées",
      "Editar metadatos"
    ]
  ],
  [
    "إزالة Metadata",
    [
      "Remove metadata",
      "Supprimer les métadonnées",
      "Eliminar metadatos"
    ]
  ],
  [
    "فتح PDF والنظر إلى صفحاته لا يكشف كل ما قد يحتويه. قد توجد بيانات وصفية مثل اسم المؤلف، تعليقات، مرفقات، حقول نموذج، أو طبقة نص OCR خلف صورة ممسوحة. قبل مشاركة مستند حساس، افحص أكثر من الشكل الظاهر.",
    [
      "Opening a PDF and viewing its pages does not reveal everything it may contain. There may be metadata such as an author's name, comments, attachments, form fields or an OCR text layer behind a scanned image. Before sharing a sensitive document, inspect more than its appearance.",
      "Ouvrir un PDF et regarder ses pages ne révèle pas tout son contenu potentiel. Il peut contenir des métadonnées comme le nom de l’auteur, des commentaires, pièces jointes, champs de formulaire ou une couche OCR derrière une image numérisée. Avant un partage sensible, examinez plus que l’apparence.",
      "Abrir un PDF y mirar sus páginas no revela todo lo que puede contener. Puede haber metadatos como el nombre del autor, comentarios, adjuntos, campos de formulario o una capa OCR detrás de una imagen escaneada. Antes de compartir un documento sensible, inspecciona más que su apariencia."
    ]
  ],
  [
    "ابدأ بالبيانات الوصفية",
    [
      "Start with metadata",
      "Commencez par les métadonnées",
      "Empieza por los metadatos"
    ]
  ],
  [
    "Title وAuthor وSubject وKeywords قد تأتي تلقائيًا من Word أو برنامج إنشاء PDF. هذه البيانات لا تظهر عادة داخل الصفحة لكنها تُقرأ من خصائص الملف. إزالة metadata لا تغير النص الظاهر، لكنها تقلل المعلومات الجانبية التي ترافق المستند.",
    [
      "Title, Author, Subject and Keywords may be inherited automatically from Word or PDF creation software. They are not usually visible on the page but can be read in file properties. Metadata removal does not change visible text, but reduces the ancillary information accompanying the document.",
      "Title, Author, Subject et Keywords peuvent provenir automatiquement de Word ou du logiciel de création PDF. Ces données ne sont généralement pas visibles sur la page mais se lisent dans les propriétés. Leur suppression ne change pas le texte visible, mais réduit les informations annexes au document.",
      "Title, Author, Subject y Keywords pueden proceder automáticamente de Word o del programa de creación PDF. Normalmente no aparecen en la página, pero se pueden leer en las propiedades. Eliminarlos no cambia el texto visible, sino que reduce la información adicional que acompaña al documento."
    ]
  ],
  [
    "التعليقات والملاحظات",
    [
      "Comments and annotations",
      "Commentaires et annotations",
      "Comentarios y anotaciones"
    ]
  ],
  [
    "بعض برامج PDF تحفظ التعليقات والـannotations داخل الملف حتى إذا لم تكن واضحة عند العرض الافتراضي. راجع لوحة التعليقات إن كان المستند مرّ بمرحلة مراجعة جماعية. كذلك افحص الحقول المخفية أو الأزرار في النماذج التفاعلية.",
    [
      "Some PDF applications save comments and annotations within the file even when they are not obvious in the default view. Check the comments panel if the document underwent collaborative review. Inspect hidden fields or buttons in interactive forms as well.",
      "Certains logiciels PDF conservent les commentaires et annotations dans le fichier même lorsqu’ils ne sont pas visibles par défaut. Consultez le panneau des commentaires après une révision collaborative. Inspectez aussi les champs cachés ou boutons des formulaires interactifs.",
      "Algunos programas PDF guardan comentarios y anotaciones en el archivo aunque no se vean en la vista predeterminada. Consulta el panel de comentarios si hubo revisión colaborativa. Inspecciona también campos ocultos o botones de formularios interactivos."
    ]
  ],
  [
    "OCR قد يكشف نصًا غير ظاهر بوضوح",
    [
      "OCR may reveal text that is not clearly visible",
      "L’OCR peut révéler un texte peu visible",
      "OCR puede revelar texto que no se ve claramente"
    ]
  ],
  [
    "PDF الممسوح قد يحتوي طبقة نص قابلة للتحديد خلف الصورة. إذا تم حجب سطر بصريًا برسم مستطيل أسود فقط، النص الأصلي قد يظل قابلًا للنسخ. الحجب الآمن يحتاج redaction حقيقي يزيل المحتوى، وليس تغطيته شكليًا.",
    [
      "A scanned PDF may contain a selectable text layer behind the image. If a line is visually covered only with a black rectangle, the original text may remain copyable. Secure redaction must actually remove the content, not merely cover it visually.",
      "Un PDF numérisé peut contenir une couche de texte sélectionnable derrière l’image. Si une ligne est simplement masquée par un rectangle noir, le texte original peut rester copiable. Un caviardage sécurisé doit réellement supprimer le contenu, et non le masquer visuellement.",
      "Un PDF escaneado puede contener una capa de texto seleccionable detrás de la imagen. Si una línea se tapa solo con un rectángulo negro, el texto original puede seguir siendo copiable. La redacción segura debe eliminar realmente el contenido, no solo cubrirlo visualmente."
    ]
  ],
  [
    "الروابط والمرفقات",
    [
      "Links and attachments",
      "Liens et pièces jointes",
      "Enlaces y adjuntos"
    ]
  ],
  [
    "يمكن لـPDF أن يحتوي روابط خارجية أو ملفات مرفقة. هذه الخصائص ليست شائعة في الفواتير البسيطة لكنها مهمة في المستندات المركبة. إذا كنت ترسل نسخة نهائية للأرشيف، اسأل نفسك هل يحتاج المستلم هذه العناصر أصلًا.",
    [
      "A PDF can contain external links or attached files. These features are uncommon in simple invoices but important in complex documents. When sending a final archival copy, ask whether the recipient needs these elements at all.",
      "Un PDF peut contenir des liens externes ou des fichiers joints. Ces éléments sont peu fréquents dans les factures simples mais importants dans les documents complexes. Pour une copie finale destinée aux archives, demandez-vous si le destinataire en a réellement besoin.",
      "Un PDF puede contener enlaces externos o archivos adjuntos. Son poco frecuentes en facturas sencillas, pero importantes en documentos complejos. Al enviar una copia final para archivo, pregúntate si el destinatario realmente necesita esos elementos."
    ]
  ],
  [
    "قائمة فحص قبل الإرسال",
    [
      "Checklist before sending",
      "Liste de contrôle avant envoi",
      "Lista de comprobación antes de enviar"
    ]
  ],
  [
    "افتح الخصائص، راجع التعليقات، جرّب Ctrl+A أو تحديد النص في المناطق الحساسة، افحص الحقول، ثم احفظ نسخة منفصلة للمشاركة. لا تعمل مباشرة على النسخة الوحيدة من المستند.",
    [
      "Open properties, review comments, try Ctrl+A or selecting text in sensitive areas, inspect fields, then save a separate sharing copy. Do not work directly on the only copy of the document.",
      "Ouvrez les propriétés, vérifiez les commentaires, essayez Ctrl+A ou la sélection de texte dans les zones sensibles, inspectez les champs, puis enregistrez une copie séparée pour le partage. Ne travaillez pas directement sur l’unique exemplaire.",
      "Abre las propiedades, revisa los comentarios, prueba Ctrl+A o selecciona texto en zonas sensibles, inspecciona los campos y guarda una copia separada para compartir. No trabajes directamente sobre la única copia."
    ]
  ],
  [
    "إزالة metadata لا تعني حذف معلومات شخصية مكتوبة داخل الصفحة.",
    [
      "Removing metadata does not remove personal information written on a page.",
      "Supprimer les métadonnées ne supprime pas les informations personnelles écrites sur la page.",
      "Eliminar metadatos no elimina información personal escrita en una página."
    ]
  ],
  [
    "المستطيل الأسود فوق النص ليس redaction آمنًا إذا بقي النص خلفه.",
    [
      "A black rectangle over text is not secure redaction if the text remains underneath.",
      "Un rectangle noir sur le texte n’est pas un caviardage sécurisé si le texte subsiste dessous.",
      "Un rectángulo negro sobre el texto no es una redacción segura si el texto sigue debajo."
    ]
  ],
  [
    "احتفظ بنسخة أصلية غير منقحة في مكان آمن إذا كنت تحتاجها لاحقًا.",
    [
      "Keep an unredacted original in a secure place if you need it later.",
      "Conservez un original non caviardé dans un endroit sûr si vous en avez besoin plus tard.",
      "Conserva un original sin censurar en un lugar seguro si lo necesitas después."
    ]
  ],
  [
    "سيناريو مشاركة ملف عقد بعد إخفاء بيانات شخص",
    [
      "Scenario: sharing a contract after removing personal details",
      "Scénario : partager un contrat après retrait de données personnelles",
      "Caso: compartir un contrato tras retirar datos personales"
    ]
  ],
  [
    "افترض أنك تريد مشاركة نسخة من عقد بدون رقم هوية أو بيانات اتصال. الخطوات التالية تختلف لأن كل خطوة تحذف نوعًا مختلفًا من المعلومات:",
    [
      "Suppose you want to share a contract copy without an ID number or contact details. The following steps differ because each removes a different kind of information:",
      "Supposons que vous souhaitiez partager une copie de contrat sans numéro d’identité ni coordonnées. Les étapes suivantes diffèrent car chacune retire un type d’information distinct :",
      "Supón que quieres compartir una copia de un contrato sin número de identidad ni datos de contacto. Los pasos siguientes son distintos porque cada uno elimina un tipo diferente de información:"
    ]
  ],
  [
    "المحتوى الظاهر:",
    [
      "Visible content:",
      "Contenu visible :",
      "Contenido visible:"
    ]
  ],
  [
    "لا تضع مستطيلًا أسود فوق السطر فقط. استخدم برنامجًا يدعم Redaction حقيقيًا يزيل بيانات الصفحة، ثم جرّب تحديد النص ونسخه من المنطقة المعالجة.",
    [
      "Do not merely put a black rectangle over the line. Use software supporting genuine redaction that removes page data, then try selecting and copying text from the processed area.",
      "Ne placez pas seulement un rectangle noir sur la ligne. Utilisez un logiciel de caviardage réel qui supprime les données de la page, puis essayez de sélectionner et copier le texte de la zone traitée.",
      "No pongas solo un rectángulo negro sobre la línea. Usa software de redacción segura real que elimine los datos de página y luego intenta seleccionar y copiar texto de la zona procesada."
    ]
  ],
  [
    "البيانات الوصفية:",
    [
      "Metadata:",
      "Métadonnées :",
      "Metadatos:"
    ]
  ],
  [
    "افحص حقول Title وAuthor وSubject، ثم استخدم",
    [
      "Inspect the Title, Author and Subject fields, then use",
      "Vérifiez les champs Title, Author et Subject, puis utilisez",
      "Inspecciona los campos Title, Author y Subject y utiliza"
    ]
  ],
  [
    "عند الحاجة. هذه العملية لا تنقح بيانات الهوية المكتوبة داخل الصفحة.",
    [
      "if necessary. This does not redact identity information written on the page.",
      "si nécessaire. Cette opération ne caviarde pas les données d’identité écrites sur la page.",
      "si es necesario. Esta operación no censura los datos de identidad escritos en la página."
    ]
  ],
  [
    "التعليقات والحقول:",
    [
      "Comments and fields:",
      "Commentaires et champs :",
      "Comentarios y campos:"
    ]
  ],
  [
    "راجع أي ملاحظات مراجعة أو حقول نموذج مخفية. تغيير شكل الصفحة لا يعني حذف بنية المستند.",
    [
      "Review any review annotations or hidden form fields. Changing page appearance does not mean removing document structure.",
      "Vérifiez les annotations de révision et les champs de formulaire cachés. Modifier l’apparence ne signifie pas supprimer la structure du document.",
      "Revisa las anotaciones de revisión y los campos ocultos de formularios. Cambiar la apariencia no significa eliminar la estructura del documento."
    ]
  ],
  [
    "طبقة OCR والمرفقات:",
    [
      "OCR layer and attachments:",
      "Couche OCR et pièces jointes :",
      "Capa OCR y adjuntos:"
    ]
  ],
  [
    "جرّب البحث عن النص المحجوب، وافحص مرفقات المستند بعارض PDF متقدم إن كانت موجودة.",
    [
      "Try searching for the hidden text and inspect any document attachments using an advanced PDF viewer.",
      "Essayez de rechercher le texte masqué et inspectez les éventuelles pièces jointes avec un lecteur PDF avancé.",
      "Intenta buscar el texto oculto e inspecciona los adjuntos, si existen, con un visor PDF avanzado."
    ]
  ],
  [
    "حد الأداة:",
    [
      "Tool limitation:",
      "Limite de l’outil :",
      "Límite de la herramienta:"
    ]
  ],
  [
    "DocMivo لا يقدّم حاليًا أداة Redaction موثوقة لإزالة النصوص الحساسة من بنية PDF. استخدم أداة مخصصة لهذه المهمة، ولا تنشر نسخة حساسة حتى تتحقق منها في قارئ مستقل.",
    [
      "DocMivo does not currently offer a reliable redaction tool for removing sensitive text from PDF structure. Use a dedicated tool for this task, and do not publish a sensitive copy until you have verified it in an independent reader.",
      "DocMivo ne propose pas actuellement d’outil de caviardage fiable pour retirer les textes sensibles de la structure PDF. Utilisez un outil dédié et ne publiez pas une copie sensible avant de l’avoir vérifiée dans un lecteur indépendant.",
      "DocMivo no ofrece actualmente una herramienta de redacción segura fiable para retirar texto sensible de la estructura PDF. Usa una herramienta específica y no publiques una copia sensible hasta verificarla en un lector independiente."
    ]
  ],
  [
    "احتفظ بنسخة أصلية في مكان موثوق؛ المشاركة يجب أن تتم من نسخة منفصلة تم فحصها بعد كل تغيير.",
    [
      "Keep the original in a trusted location; share only a separate copy checked after each change.",
      "Conservez l’original dans un emplacement sûr ; partagez uniquement une copie distincte vérifiée après chaque modification.",
      "Conserva el original en un lugar seguro; comparte solo una copia separada que hayas comprobado tras cada cambio."
    ]
  ],
  [
    "حماية PDF",
    [
      "Protect PDF",
      "Protéger un PDF",
      "Proteger PDF"
    ]
  ],
  [
    "نظّف حقول Title وAuthor وSubject وKeywords وCreator وProducer من ملف PDF أو عدة ملفات محليًا. تحقق من النسخ الناتجة قبل مشاركتها؛ هذه العملية ليست تنقيحًا أمنيًا كاملًا.",
    [
      "Clear Title, Author, Subject, Keywords, Creator and Producer from one or more PDFs locally. Verify the output copies before sharing; this operation is not comprehensive security redaction.",
      "Videz Title, Author, Subject, Keywords, Creator et Producer dans un ou plusieurs PDF localement. Vérifiez les copies obtenues avant partage ; cette opération n’est pas un caviardage de sécurité complet.",
      "Vacía Title, Author, Subject, Keywords, Creator y Producer de uno o varios PDF localmente. Verifica las copias resultantes antes de compartir; esta operación no es una redacción segura integral."
    ]
  ],
  [
    "اختر ملفات PDF من جهازك — تتم المعالجة محليًا",
    [
      "Choose PDFs from your device — processing is local",
      "Choisissez les PDF sur votre appareil — traitement local",
      "Elige PDF de tu dispositivo — procesamiento local"
    ]
  ],
  [
    "ينظف الحقول الوصفية المحددة من كل ملف على حدة. ملف واحد: PDF؛ عدة ملفات: ZIP. الحد الأقصى 20 ملفًا بإجمالي 100 MiB.",
    [
      "Clears the specified metadata fields in each file separately. One file: PDF; multiple files: ZIP. Limit: 20 files totaling 100 MiB.",
      "Vide les champs de métadonnées indiqués dans chaque fichier séparément. Un fichier : PDF ; plusieurs : ZIP. Limite : 20 fichiers totalisant 100 Mio.",
      "Vacía los campos de metadatos indicados en cada archivo por separado. Un archivo: PDF; varios: ZIP. Límite: 20 archivos con 100 MiB en total."
    ]
  ],
  [
    "ما الذي تتم إزالته؟",
    [
      "What is removed?",
      "Qu’est-ce qui est supprimé ?",
      "¿Qué se elimina?"
    ]
  ],
  [
    "Metadata مثل Author وTitle تختلف عن النص داخل الصفحة. إزالة البيانات الوصفية لا تمحو اسمًا مكتوبًا في المستند ولا تعد Redaction.",
    [
      "Metadata such as Author and Title differs from page text. Metadata removal does not erase a name written in the document and is not redaction.",
      "Les métadonnées comme Author et Title diffèrent du texte des pages. Leur suppression n’efface pas un nom écrit dans le document et ne constitue pas un caviardage.",
      "Los metadatos como Author y Title son distintos del texto de página. Eliminarlos no borra un nombre escrito en el documento ni constituye una redacción segura."
    ]
  ],
  [
    "إزالة حقول Metadata المحددة من PDF",
    [
      "Remove specified PDF metadata fields",
      "Supprimer les champs de métadonnées PDF spécifiés",
      "Eliminar campos específicos de metadatos PDF"
    ]
  ],
  [
    "اختر ملف PDF أو عدة ملفات من جهازك، واحتفظ بنسخها الأصلية قبل بدء التعديل.",
    [
      "Select one or more PDFs from your device and keep original copies before editing.",
      "Sélectionnez un ou plusieurs PDF sur votre appareil et conservez les originaux avant modification.",
      "Selecciona uno o varios PDF de tu dispositivo y conserva las copias originales antes de editar."
    ]
  ],
  [
    "اضغط «ابدأ العملية»؛ تنشئ الأداة نسخة جديدة باسم",
    [
      "Select Start processing; the tool creates a new copy named",
      "Sélectionnez Lancer le traitement ; l’outil crée une nouvelle copie nommée",
      "Selecciona Iniciar proceso; la herramienta crea una copia nueva llamada"
    ]
  ],
  [
    "لملف واحد، أو",
    [
      "for one file, or",
      "pour un fichier, ou",
      "para un archivo, o"
    ]
  ],
  [
    "يحتوي ملفات منفصلة مرقمة حسب ترتيب الاختيار لعدة ملفات. إذا تعذر التحقق من أحد الملفات، لن يتم تنزيل دفعة ناقصة.",
    [
      "containing separate files numbered in selection order for multiple files. If a file cannot be verified, an incomplete batch will not be downloaded.",
      "contenant des fichiers distincts numérotés selon l’ordre de sélection. Si un fichier ne peut être vérifié, aucun lot incomplet ne sera téléchargé.",
      "que contiene archivos separados numerados según el orden de selección. Si no se puede verificar un archivo, no se descargará un lote incompleto."
    ]
  ],
  [
    "افتح النسخة في",
    [
      "Open the copy in",
      "Ouvrez la copie dans",
      "Abre la copia en"
    ]
  ],
  [
    "أو عارض آخر لقراءة الحقول بعد الحفظ.",
    [
      "or another viewer to read the fields after saving.",
      "ou dans un autre lecteur pour vérifier les champs après enregistrement.",
      "u otro visor para leer los campos tras guardar."
    ]
  ],
  [
    "راجع صفحات المستند وتأكد أن النصوص والمرفقات التي تنوي مشاركتها مناسبة فعلًا.",
    [
      "Review the document pages and verify that the text and attachments you intend to share are appropriate.",
      "Examinez les pages et vérifiez que les textes et pièces jointes à partager sont appropriés.",
      "Revisa las páginas y comprueba que los textos y adjuntos que vas a compartir son adecuados."
    ]
  ],
  [
    "تعيد الأداة تعيين حقول",
    [
      "The tool resets the fields",
      "L’outil réinitialise les champs",
      "La herramienta restablece los campos"
    ]
  ],
  [
    "في مستند PDF المحفوظ. هذا لا يساوي التنقيح الأمني الكامل لكل آثار المستند.",
    [
      "in the saved PDF. This is not equivalent to comprehensive security redaction of all document traces.",
      "dans le PDF enregistré. Cela n’équivaut pas à un caviardage de sécurité complet de toutes les traces du document.",
      "en el PDF guardado. No equivale a una redacción segura integral de todos los rastros del documento."
    ]
  ],
  [
    "ما الذي تُزيله هذه العملية، وما الذي قد يبقى؟",
    [
      "What does this operation remove, and what may remain?",
      "Que supprime cette opération et que peut-il rester ?",
      "¿Qué elimina esta operación y qué puede permanecer?"
    ]
  ],
  [
    "استخدمها قبل مشاركة تقرير تظهر في خصائصه أسماء مؤلفين أو برامج إنشاء لا تحتاج الجهة المستلمة لمعرفتها. لكن قد يبقى داخل الملف نص واضح، صور، تعليقات، روابط، مرفقات، حقول نماذج، أو معلومات في هياكل أخرى لا تستهدفها هذه الأداة.",
    [
      "Use it before sharing a report whose properties reveal author names or creation software that recipients do not need to know. However, visible text, images, comments, links, attachments, form fields or information in other structures outside the tool's scope may remain.",
      "Utilisez-la avant de partager un rapport dont les propriétés révèlent des auteurs ou logiciels de création que le destinataire n’a pas besoin de connaître. Du texte visible, des images, commentaires, liens, pièces jointes, champs de formulaire ou informations dans d’autres structures non ciblées peuvent subsister.",
      "Úsala antes de compartir un informe cuyas propiedades revelen autores o programas que el destinatario no necesita conocer. Pueden permanecer texto visible, imágenes, comentarios, enlaces, adjuntos, campos de formulario u otros datos en estructuras que la herramienta no trata."
    ]
  ],
  [
    "قد تختلف طريقة عرض الحقول وكتابتها بين برامج PDF. إذا كان الهدف حماية بيانات حساسة أو حذف معلومات سرية من الصفحة، تحتاج إلى فحص شامل وأداة Redaction حقيقية؛ لا تعتمد على إزالة Metadata كبديل.",
    [
      "PDF applications may display and write fields differently. To protect sensitive data or remove confidential page information, use a comprehensive inspection and genuine redaction tool; do not rely on metadata removal as a substitute.",
      "Les logiciels PDF peuvent afficher et écrire les champs différemment. Pour protéger des données sensibles ou retirer des informations confidentielles de la page, utilisez une inspection complète et un véritable outil de caviardage ; ne vous fiez pas à la seule suppression des métadonnées.",
      "Los programas PDF pueden mostrar y escribir campos de forma distinta. Para proteger datos sensibles o eliminar información confidencial de una página, necesitas una inspección completa y una herramienta de redacción segura real; no confíes en eliminar metadatos como sustituto."
    ]
  ],
  [
    "مراجعة ما بعد التنزيل",
    [
      "Post-download review",
      "Vérification après téléchargement",
      "Revisión después de descargar"
    ]
  ],
  [
    "افحص الملفين الأصلي والمعدّل بأداة معلومات PDF، وقارن الحقول التي استهدفتها العملية.",
    [
      "Inspect the original and modified files with a PDF information tool and compare the targeted fields.",
      "Inspectez les fichiers original et modifié avec un outil d’informations PDF et comparez les champs ciblés.",
      "Inspecciona los archivos original y modificado con una herramienta de información PDF y compara los campos tratados."
    ]
  ],
  [
    "افتح أول وآخر صفحة، وراجع عدد الصفحات للتأكد أن الملف ما زال قابلاً للاستخدام.",
    [
      "Open the first and last pages and verify the page count to ensure the file remains usable.",
      "Ouvrez les première et dernière pages et vérifiez le nombre de pages pour vous assurer que le fichier reste utilisable.",
      "Abre la primera y última página y verifica el número de páginas para asegurar que el archivo siga siendo utilizable."
    ]
  ],
  [
    "ابحث عن الاسم أو الرقم الذي تريد حذفه داخل النص: إذا وُجد داخل الصفحة فلن تزيله العملية.",
    [
      "Search the text for the name or number you want to remove: if it is on the page, this operation will not remove it.",
      "Recherchez dans le texte le nom ou numéro à retirer : s’il figure sur la page, cette opération ne le supprimera pas.",
      "Busca en el texto el nombre o número que quieres eliminar: si está en la página, esta operación no lo eliminará."
    ]
  ],
  [
    "قبل مشاركة ملف مهم، افحص التعليقات والطبقات النصية والمرفقات باستخدام برنامج عرض متخصص إذا كانت من مخاطر الحالة.",
    [
      "Before sharing an important file, inspect comments, text layers and attachments using a specialized viewer if they pose a risk in your situation.",
      "Avant de partager un fichier important, examinez les commentaires, couches de texte et pièces jointes avec un lecteur spécialisé s’ils présentent un risque dans votre situation.",
      "Antes de compartir un archivo importante, inspecciona comentarios, capas de texto y adjuntos con un visor especializado si representan un riesgo en tu caso."
    ]
  ],
  [
    "لشرح الفروق بين الخصائص والمحتوى الظاهر والتعليقات، اقرأ",
    [
      "For an explanation of the differences between properties, visible content and comments, read",
      "Pour comprendre les différences entre propriétés, contenu visible et commentaires, lisez",
      "Para entender las diferencias entre propiedades, contenido visible y comentarios, lee"
    ]
  ],
  [
    "دليل خصوصية PDF",
    [
      "PDF privacy guide",
      "Guide de confidentialité PDF",
      "Guía de privacidad PDF"
    ]
  ]
]);
