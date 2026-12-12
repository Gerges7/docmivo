// Reviewed EN, FR and ES translations for the damaged-PDF repair guide.
export const repairGuidePhrases = new Map([
  [
    "إصلاح PDF التالف غير متاح حاليًا",
    [
      "Repairing damaged PDFs is currently unavailable",
      "La réparation des PDF endommagés est actuellement indisponible",
      "La reparación de PDF dañados no está disponible actualmente"
    ]
  ],
  [
    "المقال يشرح حدود الإصلاح ومخاطر الملفات التالفة. يمكنك تجربة فحص معلومات PDF أو استخراج الصفحات إن كان الملف ما زال قابلًا للقراءة، لكن ذلك لا يعادل إصلاح بنية ملف تالف.",
    [
      "This article explains the limits and risks of repairing damaged files. You can try checking PDF information or extracting pages if the file is still readable, but these actions do not repair a damaged file structure.",
      "Cet article explique les limites et les risques liés à la réparation de fichiers endommagés. Vous pouvez essayer de consulter les informations du PDF ou d'extraire des pages si le fichier reste lisible, mais cela ne répare pas la structure d'un fichier endommagé.",
      "Este artículo explica los límites y riesgos de reparar archivos dañados. Puedes intentar consultar la información del PDF o extraer páginas si el archivo aún se puede leer, pero esas acciones no reparan la estructura de un archivo dañado."
    ]
  ],
  [
    "فحص معلومات PDF",
    [
      "Inspect PDF information",
      "Examiner les informations du PDF",
      "Consultar la información del PDF"
    ]
  ],
  [
    "رسالة cannot open PDF لا تعني دائمًا أن كل المحتوى ضاع. أحيانًا يكون هيكل الفهرسة الداخلي أو xref غير متسق بينما كائنات الصفحات ما زالت موجودة. أدوات الإصلاح تحاول إعادة بناء هذه البنية، لكنها لا تستطيع اختراع بيانات حُذفت فعليًا من الملف.",
    [
      "A “cannot open PDF” message does not always mean all content is lost. Sometimes the internal index or xref structure is inconsistent while the page objects still exist. Repair tools try to rebuild that structure, but they cannot recreate data that has actually been removed from the file.",
      "Le message « cannot open PDF » ne signifie pas toujours que tout le contenu est perdu. Il arrive que l'index interne ou la structure xref soit incohérent alors que les objets des pages existent encore. Les outils de réparation tentent de reconstruire cette structure, mais ne peuvent pas recréer des données réellement supprimées du fichier.",
      "El mensaje «cannot open PDF» no siempre significa que se haya perdido todo el contenido. A veces el índice interno o la estructura xref es incoherente, aunque los objetos de las páginas sigan existiendo. Las herramientas de reparación intentan reconstruir esa estructura, pero no pueden recuperar datos que se hayan eliminado realmente del archivo."
    ]
  ],
  [
    "أسباب التلف الشائعة",
    [
      "Common causes of file damage",
      "Causes courantes d'endommagement",
      "Causas habituales de daños"
    ]
  ],
  [
    "تنزيل انقطع، نسخ ملف قبل اكتمال الكتابة، أو برنامج أنشأ PDF ببنية غير متوافقة. بعض القراء تتسامح مع الخطأ بينما آخرون يرفضون الملف بالكامل.",
    [
      "An interrupted download, copying a file before writing is complete, or software that creates a PDF with an incompatible structure can cause damage. Some readers tolerate the error while others reject the file entirely.",
      "Un téléchargement interrompu, la copie d'un fichier avant la fin de son écriture ou un logiciel qui crée un PDF avec une structure incompatible peuvent provoquer des dommages. Certains lecteurs tolèrent l'erreur, tandis que d'autres refusent complètement le fichier.",
      "Una descarga interrumpida, copiar un archivo antes de que termine de escribirse o un programa que genere un PDF con una estructura incompatible pueden causar daños. Algunos lectores toleran el error, mientras que otros rechazan el archivo por completo."
    ]
  ],
  [
    "ماذا يفعل الإصلاح؟",
    [
      "What does repair do?",
      "Que fait la réparation ?",
      "¿Qué hace la reparación?"
    ]
  ],
  [
    "محركات مثل qpdf أو مكتبات PDF يمكنها قراءة الكائنات المتاحة وإعادة كتابة ملف ببنية xref صحيحة وضغط سليم. إذا كانت الصفحة نفسها موجودة، قد تعود قابلة للفتح.",
    [
      "Engines such as qpdf or PDF libraries can read available objects and rewrite a file with a valid xref structure and compression. If the page data still exists, the page may become readable again.",
      "Des moteurs comme qpdf ou des bibliothèques PDF peuvent lire les objets disponibles et réécrire le fichier avec une structure xref et une compression correctes. Si les données de la page existent encore, celle-ci peut redevenir lisible.",
      "Motores como qpdf o bibliotecas PDF pueden leer los objetos disponibles y volver a escribir el archivo con una estructura xref y una compresión correctas. Si los datos de la página siguen existiendo, puede volver a abrirse."
    ]
  ],
  [
    "متى لا ينجح؟",
    [
      "When can repair fail?",
      "Quand la réparation peut-elle échouer ?",
      "¿Cuándo puede fallar la reparación?"
    ]
  ],
  [
    "إذا كان نصف الملف مفقودًا بسبب تنزيل ناقص، أو stream الصورة مبتورًا، لا توجد أداة تضمن الاستعادة. قد تُستعاد بعض الصفحات فقط أو لا شيء.",
    [
      "If half the file is missing because a download was incomplete, or an image stream is truncated, no tool can guarantee recovery. Only some pages may be recovered, or none at all.",
      "Si la moitié du fichier manque à cause d'un téléchargement incomplet ou si le flux d'une image est tronqué, aucun outil ne peut garantir la récupération. Seules certaines pages peuvent être récupérées, voire aucune.",
      "Si falta la mitad del archivo por una descarga incompleta o el flujo de una imagen está truncado, ninguna herramienta puede garantizar la recuperación. Es posible recuperar solo algunas páginas o ninguna."
    ]
  ],
  [
    "لا تستبدل الأصل",
    [
      "Do not overwrite the original",
      "Ne remplacez pas l'original",
      "No sobrescribas el original"
    ]
  ],
  [
    "نفذ الإصلاح على نسخة. الملف التالف نفسه قد يكون مفيدًا لمحاولة مختلفة أو لاستعادته من backup. لا تجعل أداة الإصلاح تحفظ فوق النسخة الوحيدة.",
    [
      "Attempt repairs on a copy. The damaged file itself may be useful for another recovery attempt or for restoring from a backup. Never let a repair tool overwrite your only copy.",
      "Effectuez les réparations sur une copie. Le fichier endommagé peut être utile pour une autre tentative ou pour une restauration à partir d'une sauvegarde. Ne laissez jamais un outil de réparation écraser votre unique copie.",
      "Intenta reparar una copia. El archivo dañado puede servir para otro intento de recuperación o para restaurarlo desde una copia de seguridad. No permitas que una herramienta sobrescriba tu única copia."
    ]
  ],
  [
    "اختبر كل الصفحات",
    [
      "Check every page",
      "Vérifiez toutes les pages",
      "Comprueba todas las páginas"
    ]
  ],
  [
    "فتح الصفحة الأولى ليس كافيًا. مرّ سريعًا على thumbnails، وابحث عن صفحات بيضاء أو صور ناقصة. إذا كان الملف مهمًا، قارن عدد الصفحات والملف المصدر إن توفر.",
    [
      "Opening the first page is not enough. Scan the thumbnails and look for blank pages or missing images. If the file is important, compare the page count with the source file if available.",
      "Ouvrir la première page ne suffit pas. Parcourez les miniatures et recherchez les pages blanches ou les images manquantes. Si le fichier est important, comparez le nombre de pages avec le fichier source, s'il est disponible.",
      "No basta con abrir la primera página. Revisa las miniaturas y busca páginas en blanco o imágenes ausentes. Si el archivo es importante, compara el número de páginas con el original si está disponible."
    ]
  ],
  [
    "خطوات آمنة قبل محاولة إصلاح ملف تالف",
    [
      "Safe steps before attempting to repair a damaged file",
      "Étapes sûres avant de tenter de réparer un fichier endommagé",
      "Pasos seguros antes de intentar reparar un archivo dañado"
    ]
  ],
  [
    "أعد تنزيل الملف من المصدر؛ قد يكون السبب تنزيلًا لم يكتمل.",
    [
      "Download the file again from its source; the original download may have been incomplete.",
      "Téléchargez à nouveau le fichier depuis sa source ; le premier téléchargement était peut-être incomplet.",
      "Vuelve a descargar el archivo desde su origen; es posible que la descarga inicial no se completara."
    ]
  ],
  [
    "قارن حجم الملف بالنسخة التي أرسلها المصدر إن أمكن، وافحص أن الامتداد لا يخفي نوع ملف مختلفًا.",
    [
      "If possible, compare the file size with the source copy and check that the extension is not hiding a different file type.",
      "Si possible, comparez la taille du fichier avec la copie source et vérifiez que l'extension ne masque pas un autre type de fichier.",
      "Si es posible, compara el tamaño del archivo con la copia de origen y comprueba que la extensión no oculte otro tipo de archivo."
    ]
  ],
  [
    "أنشئ نسخة للعمل ولا تحفظ فوق الملف الوحيد.",
    [
      "Create a working copy and do not save over your only file.",
      "Créez une copie de travail et n'enregistrez pas par-dessus votre seul fichier.",
      "Crea una copia de trabajo y no guardes encima de tu único archivo."
    ]
  ],
  [
    "جرّب فتح النسخة في قارئ PDF آخر؛ بعض القراء يتسامحون مع أخطاء بنيوية أكثر من غيرهم.",
    [
      "Try opening the copy in another PDF reader; some readers tolerate structural errors better than others.",
      "Essayez d'ouvrir la copie dans un autre lecteur PDF ; certains lecteurs tolèrent mieux les erreurs structurelles que d'autres.",
      "Prueba a abrir la copia en otro lector de PDF; algunos lectores toleran mejor los errores estructurales que otros."
    ]
  ],
  [
    "إذا كان جدول الفهرسة أو مرجع xref تالفًا بينما بيانات الصفحات ما زالت موجودة، قد يستطيع محرك متخصص إعادة كتابة بنية الملف. أما إذا كانت بيانات صورة أو صفحات كاملة مفقودة من البايتات، فلا يمكن لأداة أن تعيد إنشاء محتوى لم يعد موجودًا. وقد ينجح الإصلاح جزئيًا فقط.",
    [
      "If the index table or xref reference is damaged while the page data still exists, a specialized engine may be able to rewrite the file structure. But if image data or entire pages are missing from the bytes, no tool can recreate content that no longer exists. Repair may only be partially successful.",
      "Si la table d'index ou la référence xref est endommagée alors que les données des pages existent encore, un moteur spécialisé peut parfois réécrire la structure du fichier. En revanche, si les données d'image ou des pages entières ont disparu des octets, aucun outil ne peut recréer un contenu qui n'existe plus. La réparation peut n'être que partielle.",
      "Si la tabla de índice o la referencia xref está dañada, pero los datos de las páginas siguen presentes, un motor especializado quizá pueda reescribir la estructura del archivo. Sin embargo, si faltan los datos de una imagen o páginas enteras en los bytes, ninguna herramienta puede recrear contenido que ya no existe. La reparación puede ser solo parcial."
    ]
  ],
  [
    "خدمة إصلاح PDF غير مفعّلة حاليًا على الموقع. هذا الدليل يشرح خطوات التشخيص العامة ولا يعني أن أداة الإصلاح متاحة أو أن الموقع يستطيع استعادة ملفك الآن.",
    [
      "The PDF repair service is currently disabled on the site. This guide explains general diagnostic steps; it does not mean the repair tool is available or that the site can recover your file now.",
      "Le service de réparation PDF est actuellement désactivé sur le site. Ce guide présente des étapes générales de diagnostic ; il ne signifie pas que l'outil de réparation est disponible ni que le site peut récupérer votre fichier actuellement.",
      "El servicio de reparación de PDF está desactivado actualmente en el sitio. Esta guía explica pasos generales de diagnóstico; no significa que la herramienta esté disponible ni que el sitio pueda recuperar tu archivo ahora."
    ]
  ],
  [
    "أعد تنزيل الملف من المصدر أولًا إذا أمكن.",
    [
      "If possible, download the file again from its source first.",
      "Si possible, téléchargez d'abord le fichier à nouveau depuis sa source.",
      "Si es posible, vuelve a descargar primero el archivo desde su origen."
    ]
  ],
  [
    "احتفظ بالنسخة التالفة.",
    [
      "Keep the damaged copy.",
      "Conservez la copie endommagée.",
      "Conserva la copia dañada."
    ]
  ],
  [
    "راجع كل الصفحات بعد الإصلاح.",
    [
      "Review every page after repair.",
      "Vérifiez toutes les pages après réparation.",
      "Revisa todas las páginas después de la reparación."
    ]
  ],
  [
    "إصلاح PDF",
    [
      "Repair PDF",
      "Réparer un PDF",
      "Reparar PDF"
    ]
  ]
]);
