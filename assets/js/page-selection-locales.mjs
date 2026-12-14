// Reviewed translations from the CI coverage inventory for extract/delete/reorder pages.
export const pageSelectionPhrases=new Map([
  [
    "حذف صفحات PDF",
    [
      "Delete PDF pages",
      "Supprimer des pages PDF",
      "Eliminar páginas PDF"
    ]
  ],
  [
    "استخراج صفحات PDF",
    [
      "Extract PDF pages",
      "Extraire des pages PDF",
      "Extraer páginas PDF"
    ]
  ],
  [
    "احذف الصفحات غير المطلوبة من ملف PDF. العملية مصممة لتتم على جهازك قدر الإمكان.",
    [
      "Delete unwanted pages from a PDF. Processing is designed to take place on your device wherever possible.",
      "Supprimez les pages inutiles d’un PDF. Le traitement est conçu pour s’effectuer sur votre appareil autant que possible.",
      "Elimina páginas innecesarias de un PDF. El procesamiento está diseñado para ejecutarse en tu dispositivo cuando sea posible."
    ]
  ],
  [
    "الصفحات المطلوب حذفها",
    [
      "Pages to delete",
      "Pages à supprimer",
      "Páginas que eliminar"
    ]
  ],
  [
    "في الاختبار استخدمنا ملفًا من 3 صفحات بعنوان ALPHA وBETA وGAMMA. بعد حذف الصفحة رقم 2، بقيت صفحتا ALPHA ثم GAMMA بالترتيب المتوقع.",
    [
      "In our test, a three-page file contained ALPHA, BETA and GAMMA. After deleting page 2, ALPHA and GAMMA remained in the expected order.",
      "Lors du test, un fichier de trois pages contenait ALPHA, BETA et GAMMA. Après suppression de la page 2, ALPHA et GAMMA sont restées dans l’ordre prévu.",
      "En la prueba usamos tres páginas con ALPHA, BETA y GAMMA. Tras eliminar la página 2, quedaron ALPHA y GAMMA en el orden previsto."
    ]
  ],
  [
    "الحذف غير قابل للعكس على النسخة الناتجة",
    [
      "Deletion cannot be undone in the output copy",
      "La suppression est irréversible dans la copie obtenue",
      "La eliminación no puede deshacerse en la copia resultante"
    ]
  ],
  [
    "اعمل على نسخة وراجع العدد بعد الحذف. صفحات الملاحق والتوقيعات قد تبدو فارغة في thumbnail لكنها تحتوي عنصرًا مهمًا.",
    [
      "Work on a copy and check the page count after deletion. Appendix or signature pages may look blank in a thumbnail but contain important content.",
      "Travaillez sur une copie et vérifiez le nombre de pages après suppression. Les annexes ou signatures peuvent sembler vides en miniature tout en contenant un élément important.",
      "Trabaja con una copia y comprueba el número de páginas tras eliminar. Los anexos o firmas pueden parecer vacíos en miniatura pero contener elementos importantes."
    ]
  ],
  [
    "حذف صفحات محددة من PDF مع التحقق من الباقي",
    [
      "Delete specific PDF pages and verify the remaining pages",
      "Supprimer des pages PDF précises et vérifier les restantes",
      "Eliminar páginas PDF concretas y verificar las restantes"
    ]
  ],
  [
    "اختر PDF، وحدّد الصفحات التي تريد إزالتها وفق ترقيم الملف الذي يبدأ من 1.",
    [
      "Select a PDF and specify the pages to remove using the file's one-based page numbering.",
      "Sélectionnez un PDF et indiquez les pages à supprimer selon la numérotation du fichier, à partir de 1.",
      "Selecciona un PDF e indica las páginas que deseas eliminar según la numeración del archivo, a partir de 1."
    ]
  ],
  [
    "في حقل «الصفحات المطلوب حذفها» اكتب أرقامًا أو نطاقات مثل",
    [
      "In the Pages to delete field, enter numbers or ranges such as",
      "Dans le champ Pages à supprimer, saisissez des numéros ou plages, par exemple",
      "En Páginas que eliminar, introduce números o rangos como"
    ]
  ],
  [
    ". الأرقام تشير إلى الصفحات المطلوب حذفها، وليس الاحتفاظ بها.",
    [
      ". The numbers identify pages to delete, not pages to keep.",
      ". Les numéros désignent les pages à supprimer, et non celles à conserver.",
      ". Los números identifican las páginas que se eliminarán, no las que se conservarán."
    ]
  ],
  [
    "نفّذ العملية وافتح الملف الناتج، ثم قارن عدد الصفحات وتسلسل الباقي مع الأصل.",
    [
      "Run the operation, open the output, and compare the page count and remaining sequence against the original.",
      "Lancez l’opération, ouvrez le résultat et comparez le nombre et l’ordre des pages restantes à l’original.",
      "Ejecuta la operación, abre el resultado y compara el número y orden de las páginas restantes con el original."
    ]
  ],
  [
    "مفيد لحذف غلاف قديم، صفحة إعلان غير لازمة، أو ورقة فارغة أُضيفت عند المسح الضوئي. إذا أردت الاحتفاظ ببضع صفحات فقط من ملف كبير، فقد تكون أداة «استخراج صفحات» أوضح وأقل عرضة لأخطاء تحديد النطاق.",
    [
      "Useful for removing an old cover, an unnecessary advertisement page or a blank scanned sheet. If you need only a few pages from a large file, Extract Pages may be clearer and less prone to range selection errors.",
      "Utile pour supprimer une ancienne couverture, une publicité inutile ou une feuille blanche numérisée. Pour ne conserver que quelques pages d’un gros fichier, l’extraction peut être plus claire et moins sujette aux erreurs de plage.",
      "Sirve para eliminar una portada antigua, publicidad innecesaria o una hoja en blanco escaneada. Si solo necesitas unas páginas de un archivo grande, extraerlas puede resultar más claro y evitar errores de rango."
    ]
  ],
  [
    "حذف الصفحة يزيلها من تسلسل صفحات الناتج، لكنه ليس بديلًا عن أداة تنقيح بيانات حساسة؛ لا تعتبره طريقة مضمونة لإزالة بيانات مخفية أو مرفقات داخل ملف PDF.",
    [
      "Deleting a page removes it from the output page sequence, but does not replace sensitive-data redaction. Do not treat it as a guaranteed way to remove hidden data or attachments from a PDF.",
      "La suppression retire une page de la séquence obtenue, mais ne remplace pas la censure des données sensibles. Elle ne garantit pas la suppression des données cachées ou pièces jointes d’un PDF.",
      "Eliminar una página la retira de la secuencia resultante, pero no sustituye la redacción segura de datos sensibles. No garantiza eliminar datos ocultos o adjuntos de un PDF."
    ]
  ],
  [
    "فقط لحذف الصفحة الثانية، وليس",
    [
      "only to delete the second page, not",
      "uniquement pour supprimer la deuxième page, et non",
      "solo para eliminar la segunda página, no"
    ]
  ],
  [
    "؛ الأخيرة ستحذف الأولى والثالثة.",
    [
      "; the latter deletes the first and third pages.",
      " ; ce dernier supprime les première et troisième pages.",
      "; este último elimina la primera y la tercera página."
    ]
  ],
  [
    "لا تحذف كل صفحات الملف؛ يجب أن يحتوي الناتج على صفحة واحدة على الأقل.",
    [
      "Do not delete every page; the output must contain at least one page.",
      "Ne supprimez pas toutes les pages ; le résultat doit en contenir au moins une.",
      "No elimines todas las páginas; el resultado debe contener al menos una."
    ]
  ],
  [
    "قد تبدو صفحة خالية من النص بينما تحتوي توقيعًا أو عنصرًا صغيرًا؛ افتحها قبل حذفها.",
    [
      "A page may look text-free but contain a signature or small element; open it before deleting.",
      "Une page sans texte apparent peut contenir une signature ou un petit élément ; ouvrez-la avant suppression.",
      "Una página sin texto aparente puede contener una firma o un elemento pequeño; ábrela antes de eliminarla."
    ]
  ],
  [
    "عملية حذف صفحات PDF تتم على جهازك داخل المتصفح. لا ترفع الملفات إلى خادم DocMivo لإجراء الحذف. احتفظ بنسخة الأصل؛ فاسترجاع صفحة حُذفت من الملف الناتج وحده ليس مضمونًا.",
    [
      "PDF page deletion runs in the browser on your device without uploading files to DocMivo servers. Keep the original; recovering a deleted page from the output alone is not guaranteed.",
      "La suppression de pages PDF se fait dans le navigateur sur votre appareil sans téléverser les fichiers vers DocMivo. Conservez l’original ; récupérer une page supprimée à partir du seul résultat n’est pas garanti.",
      "La eliminación de páginas PDF ocurre en el navegador de tu dispositivo sin subir archivos a DocMivo. Conserva el original; recuperar una página eliminada solo desde el resultado no está garantizado."
    ]
  ],
  [
    "أسئلة عن حذف صفحات",
    [
      "Questions about deleting pages",
      "Questions sur la suppression de pages",
      "Preguntas sobre eliminar páginas"
    ]
  ],
  [
    "كيف أكتب أكثر من صفحة؟",
    [
      "How do I specify multiple pages?",
      "Comment indiquer plusieurs pages ?",
      "¿Cómo indico varias páginas?"
    ]
  ],
  [
    "افصل الأرقام بفاصلة مثل 2,5 أو استخدم نطاقًا مثل 4-6. لا تكتب عدد الصفحات المطلوب الاحتفاظ بها.",
    [
      "Separate numbers with commas, such as 2,5, or use a range such as 4-6. Do not enter the number of pages you want to keep.",
      "Séparez les numéros par des virgules, par exemple 2,5, ou utilisez une plage comme 4-6. N’indiquez pas le nombre de pages à conserver.",
      "Separa los números con comas, como 2,5, o usa un rango como 4-6. No introduzcas el número de páginas que quieres conservar."
    ]
  ],
  [
    "هل يمكن استعادة صفحة محذوفة؟",
    [
      "Can I recover a deleted page?",
      "Peut-on récupérer une page supprimée ?",
      "¿Puedo recuperar una página eliminada?"
    ]
  ],
  [
    "من الأفضل الرجوع إلى النسخة الأصلية المحفوظة؛ الناتج الجديد لا يحتوي على الصفحات التي حذفتها.",
    [
      "Return to the saved original; the new output does not contain the pages you deleted.",
      "Revenez à l’original sauvegardé ; le nouveau résultat ne contient pas les pages supprimées.",
      "Vuelve al original guardado; el nuevo archivo no contiene las páginas eliminadas."
    ]
  ],
  [
    "هل يصلح حذف الصفحة لإخفاء معلومة حساسة؟",
    [
      "Does deleting a page hide sensitive information?",
      "La suppression de page permet-elle de masquer des données sensibles ?",
      "¿Eliminar una página oculta información sensible?"
    ]
  ],
  [
    "ليس بديلًا عن التنقيح الآمن (Redaction). قد تبقى بيانات وصفية أو مرفقات أو عناصر أخرى في المستند.",
    [
      "It does not replace secure redaction. Metadata, attachments or other elements may remain in the document.",
      "Cela ne remplace pas une censure sécurisée (redaction). Des métadonnées, pièces jointes ou autres éléments peuvent subsister.",
      "No sustituye la redacción segura (redaction). Pueden quedar metadatos, adjuntos u otros elementos."
    ]
  ],
  [
    "استخرج الصفحات التي تحتاجها إلى ملف PDF جديد. العملية مصممة لتتم على جهازك قدر الإمكان.",
    [
      "Extract the pages you need into a new PDF. Processing is designed to take place on your device wherever possible.",
      "Extrayez les pages nécessaires vers un nouveau PDF. Le traitement est conçu pour s’effectuer sur votre appareil autant que possible.",
      "Extrae las páginas que necesitas a un nuevo PDF. El procesamiento está diseñado para ejecutarse en tu dispositivo cuando sea posible."
    ]
  ],
  [
    "الصفحات المطلوب استخراجها",
    [
      "Pages to extract",
      "Pages à extraire",
      "Páginas que extraer"
    ]
  ],
  [
    "استخدمنا ملف اختبار من 3 صفحات؛ باختيار",
    [
      "We used a three-page test file; selecting",
      "Nous avons utilisé un fichier de test de trois pages ; en sélectionnant",
      "Usamos un archivo de prueba de tres páginas; al seleccionar"
    ]
  ],
  [
    "نتج ملف من صفحتين بالترتيب ALPHA ثم GAMMA، مع تطابق محتوى الصفحتين بالعينة الأصلية.",
    [
      "produced a two-page file ordered ALPHA then GAMMA, with both pages matching the original sample.",
      "nous avons obtenu deux pages dans l’ordre ALPHA puis GAMMA, conformes à l’échantillon original.",
      "se obtuvo un archivo de dos páginas en el orden ALPHA y GAMMA, cuyo contenido coincidía con la muestra original."
    ]
  ],
  [
    "الاستخراج بدل التقسيم",
    [
      "Extraction instead of splitting",
      "Extraction plutôt que division",
      "Extracción en lugar de división"
    ]
  ],
  [
    "إذا كنت تحتاج عددًا صغيرًا من الصفحات من ملف كبير، الاستخراج يعطي ملفًا واحدًا بالاختيارات فقط بدل إنشاء كل أجزاء المستند.",
    [
      "If you need only a few pages from a large file, extraction produces one PDF with the selected pages instead of creating every part.",
      "Pour quelques pages d’un gros fichier, l’extraction crée un seul PDF avec la sélection, plutôt que toutes les parties.",
      "Si necesitas pocas páginas de un archivo grande, extraerlas genera un PDF con la selección en vez de crear todas las partes."
    ]
  ],
  [
    "استخراج صفحات مختارة في PDF واحد",
    [
      "Extract selected pages into one PDF",
      "Extraire des pages sélectionnées dans un seul PDF",
      "Extraer páginas seleccionadas a un PDF"
    ]
  ],
  [
    "اختر ملف PDF واحدًا وحدد أرقام الصفحات الفعلية بدءًا من 1.",
    [
      "Choose one PDF and specify actual page positions starting at 1.",
      "Choisissez un PDF et indiquez les positions réelles à partir de 1.",
      "Elige un PDF e indica las posiciones reales de página a partir de 1."
    ]
  ],
  [
    "إذا كانت الأرقام ضمن عدد صفحات الملف.",
    [
      "if the numbers are within the file's page count.",
      "si les numéros ne dépassent pas le nombre de pages.",
      "si los números están dentro del total de páginas."
    ]
  ],
  [
    "ابدأ العملية لتحميل",
    [
      "Start processing to download",
      "Lancez le traitement pour télécharger",
      "Inicia el proceso para descargar"
    ]
  ],
  [
    "، ثم افتح الناتج وتحقق من عدد الصفحات وترتيبها.",
    [
      ", then open the result and verify its page count and order.",
      ", puis ouvrez le résultat et vérifiez le nombre et l’ordre des pages.",
      ", después abre el resultado y verifica el número y orden de las páginas."
    ]
  ],
  [
    "إذا كان لديك تقرير من 12 صفحة وتحتاج الصفحات 2 و4 و5 فقط، أدخل",
    [
      "If you have a 12-page report and need only pages 2, 4 and 5, enter",
      "Si vous avez un rapport de 12 pages et ne voulez que les pages 2, 4 et 5, saisissez",
      "Si tienes un informe de 12 páginas y necesitas solo las páginas 2, 4 y 5, introduce"
    ]
  ],
  [
    "للحصول على مستند واحد من ثلاث صفحات. لإنشاء مستندات مستقلة استخدم",
    [
      "to obtain one three-page document. For separate documents, use",
      "pour obtenir un document de trois pages. Pour des documents distincts, utilisez",
      "para obtener un documento de tres páginas. Para documentos separados, usa"
    ]
  ],
  [
    "يمكنك كتابة",
    [
      "You can enter",
      "Vous pouvez saisir",
      "Puedes introducir"
    ]
  ],
  [
    "لاختيار الصفحة الخامسة ثم الثانية. تُستبعد الأرقام المكررة ولا يتغير الملف الأصلي.",
    [
      "to select page five followed by page two. Duplicate numbers are excluded and the original stays unchanged.",
      "pour sélectionner la cinquième puis la deuxième page. Les doublons sont exclus et l’original reste inchangé.",
      "para seleccionar la quinta página y luego la segunda. Se excluyen los números duplicados y el original no cambia."
    ]
  ],
  [
    "ترقيم الأداة يبدأ من أول صفحة فعلية، حتى إذا اختلف الرقم المطبوع. افحص العدد في",
    [
      "The tool counts from the first actual page, even if printed numbers differ. Check the count in",
      "L’outil compte à partir de la première page réelle, même si le numéro imprimé diffère. Vérifiez le total dans",
      "La herramienta cuenta desde la primera página real, aunque difiera la numeración impresa. Comprueba el total en"
    ]
  ],
  [
    "النطاق المعكوس أو خارج حدود المستند غير صالح.",
    [
      "A reversed or out-of-range selection is invalid.",
      "Une plage inversée ou hors limites est invalide.",
      "Un rango invertido o fuera de los límites no es válido."
    ]
  ],
  [
    "لا تضمن العملية الحفاظ على التوقيعات الرقمية أو النماذج أو الإشارات المرجعية. راجع الناتج قبل مشاركته.",
    [
      "The operation does not guarantee preservation of digital signatures, forms or bookmarks. Review the output before sharing.",
      "L’opération ne garantit pas la conservation des signatures numériques, formulaires ou signets. Vérifiez le résultat avant partage.",
      "La operación no garantiza conservar firmas digitales, formularios o marcadores. Revisa el resultado antes de compartirlo."
    ]
  ],
  [
    "يُنشأ الملف المقتطع محليًا عبر نسخ صفحات PDF المطلوبة داخل المتصفح. لا يلزم رفع المستند إلى خادم DocMivo، ولا تحتاج العملية إلى إعادة رسم الصفحات كصور.",
    [
      "The extracted file is created locally by copying the requested PDF pages in the browser. No upload to DocMivo is needed, and the pages need not be rendered as images.",
      "Le fichier extrait est créé localement en copiant les pages PDF demandées dans le navigateur. Aucun envoi vers DocMivo ni rendu des pages en images n’est nécessaire.",
      "El archivo extraído se crea localmente copiando las páginas solicitadas en el navegador. No hace falta subirlo a DocMivo ni convertir las páginas en imágenes."
    ]
  ],
  [
    "أسئلة عن استخراج صفحات",
    [
      "Questions about extracting pages",
      "Questions sur l’extraction de pages",
      "Preguntas sobre extraer páginas"
    ]
  ],
  [
    "هل أحتاج إلى استخدام Split PDF بدلًا من الاستخراج؟",
    [
      "Should I use Split PDF instead of extraction?",
      "Faut-il utiliser la division PDF plutôt que l’extraction ?",
      "¿Debo usar Dividir PDF en lugar de extraer?"
    ]
  ],
  [
    "استخدم الاستخراج لتجميع صفحات مختارة في PDF واحد، والتقسيم للحصول على أجزاء منفصلة داخل ZIP.",
    [
      "Use extraction to combine selected pages into one PDF, and splitting for separate parts in a ZIP.",
      "Utilisez l’extraction pour réunir des pages choisies dans un PDF, et la division pour des parties séparées dans un ZIP.",
      "Usa la extracción para reunir páginas seleccionadas en un PDF y la división para obtener partes separadas en un ZIP."
    ]
  ],
  [
    "هل أرقام الصفحات هي أرقام الصفحات المطبوعة؟",
    [
      "Are page numbers the printed numbers?",
      "Les numéros de page sont-ils les numéros imprimés ?",
      "¿Los números de página son los impresos?"
    ]
  ],
  [
    "لا، ابدأ من ترتيب الصفحات الفعلي داخل PDF، حتى لو كان الغلاف يحمل رقمًا مختلفًا.",
    [
      "No. Use actual page positions in the PDF, even if the cover has a different printed number.",
      "Non. Utilisez les positions réelles dans le PDF, même si la couverture porte un autre numéro.",
      "No. Usa las posiciones reales dentro del PDF, aunque la portada tenga otro número."
    ]
  ],
  [
    "هل الأصل يتغير بعد الاستخراج؟",
    [
      "Does extraction change the original?",
      "L’extraction modifie-t-elle l’original ?",
      "¿La extracción cambia el original?"
    ]
  ],
  [
    "الناتج يُنزّل كملف جديد؛ ومع ذلك يُفضّل الاحتفاظ بالمصدر إلى أن تراجع الناتج.",
    [
      "The output downloads as a new file; keep the source until you have reviewed it.",
      "Le résultat est téléchargé sous forme d’un nouveau fichier ; gardez la source jusqu’à vérification.",
      "El resultado se descarga como archivo nuevo; conserva el original hasta revisarlo."
    ]
  ],
  [
    "استخرج الصفحة 2 فقط. النتيجة المتوقعة: صفحة أفقية واحدة تحتوي REPORT - PAGE 2 LANDSCAPE.",
    [
      "Extract only page 2. Expected result: one landscape page containing REPORT - PAGE 2 LANDSCAPE.",
      "Extrayez uniquement la page 2. Résultat attendu : une page paysage contenant REPORT - PAGE 2 LANDSCAPE.",
      "Extrae solo la página 2. Resultado esperado: una página horizontal con REPORT - PAGE 2 LANDSCAPE."
    ]
  ],
  [
    "أعد ترتيب صفحات PDF باستخدام تسلسل بسيط للصفحات. العملية مصممة لتتم على جهازك قدر الإمكان.",
    [
      "Reorder PDF pages using a simple page sequence. Processing is designed to take place on your device wherever possible.",
      "Réorganisez les pages PDF avec une simple séquence. Le traitement est conçu pour s’effectuer sur votre appareil autant que possible.",
      "Reordena páginas PDF usando una secuencia sencilla. El procesamiento está diseñado para ejecutarse en tu dispositivo cuando sea posible."
    ]
  ],
  [
    "ترتيب الصفحات الجديد",
    [
      "New page order",
      "Nouvel ordre des pages",
      "Nuevo orden de páginas"
    ]
  ],
  [
    "اختبرنا PDF ثلاثي الصفحات بعنوان ALPHA وBETA وGAMMA. بعد إدخال",
    [
      "We tested a three-page PDF containing ALPHA, BETA and GAMMA. After entering",
      "Nous avons testé un PDF de trois pages contenant ALPHA, BETA et GAMMA. Après avoir saisi",
      "Probamos un PDF de tres páginas con ALPHA, BETA y GAMMA. Tras introducir"
    ]
  ],
  [
    "أصبح التسلسل GAMMA ثم ALPHA ثم BETA، وتطابقت الصفحات الثلاث مع الأصل.",
    [
      "the sequence became GAMMA, ALPHA, BETA, and all three pages matched the original.",
      "l’ordre est devenu GAMMA, ALPHA, BETA et les trois pages correspondaient à l’original.",
      "la secuencia quedó GAMMA, ALPHA, BETA y las tres páginas coincidían con el original."
    ]
  ],
  [
    "ضع خطة للترتيب",
    [
      "Plan the page order",
      "Planifier l’ordre des pages",
      "Planificar el orden de páginas"
    ]
  ],
  [
    "في ملف طويل، اكتب التسلسل المطلوب قبل التنفيذ وتأكد أن كل رقم ظهر مرة واحدة. هذا يمنع تكرار صفحة أو نسيان أخرى.",
    [
      "For a long file, write the desired sequence beforehand and verify that each number occurs once. This prevents duplicates and missing pages.",
      "Pour un long fichier, écrivez la séquence à l’avance et vérifiez que chaque numéro apparaît une fois. Cela évite doublons et oublis.",
      "En un archivo largo, escribe antes la secuencia deseada y verifica que cada número aparezca una vez. Así evitas duplicados y páginas ausentes."
    ]
  ],
  [
    "إعادة ترتيب صفحات PDF بدون فقد أو تكرار",
    [
      "Reorder PDF pages without losing or duplicating them",
      "Réorganiser les pages PDF sans perte ni doublon",
      "Reordenar páginas PDF sin pérdidas ni duplicados"
    ]
  ],
  [
    "ارفع PDF وتأكد من عدد صفحاته.",
    [
      "Select a PDF and check its page count.",
      "Sélectionnez un PDF et vérifiez son nombre de pages.",
      "Selecciona un PDF y comprueba su número de páginas."
    ]
  ],
  [
    "اكتب التسلسل الكامل الجديد في «ترتيب الصفحات الجديد». لملف من 3 صفحات يمكنك كتابة",
    [
      "Enter the complete sequence in New page order. For a three-page file you can enter",
      "Saisissez la séquence complète dans Nouvel ordre des pages. Pour trois pages, vous pouvez saisir",
      "Introduce la secuencia completa en Nuevo orden de páginas. Para tres páginas puedes introducir"
    ]
  ],
  [
    "ابدأ العملية وافتح الناتج. ينبغي ظهور كل صفحة مرة واحدة بالترتيب الذي كتبته.",
    [
      "Start processing and open the output. Every page should appear once in the specified order.",
      "Lancez le traitement et ouvrez le résultat. Chaque page doit apparaître une fois dans l’ordre indiqué.",
      "Inicia el proceso y abre el resultado. Cada página debe aparecer una vez en el orden indicado."
    ]
  ],
  [
    "ترتيب الصفحات مناسب حين يُمسح الملف بترتيب خاطئ، أو توضع الملاحق قبل التقرير. هذه الأداة تغيّر ترتيب الصفحات الموجودة، لا تنشئ صفحات جديدة ولا تحذف صفحات عمدًا.",
    [
      "Reordering is useful for incorrectly ordered scans or appendices placed before the report. This tool changes the sequence of existing pages; it does not create pages or intentionally delete them.",
      "La réorganisation est utile pour les scans mal ordonnés ou annexes placées avant le rapport. L’outil change l’ordre des pages existantes sans en créer ni en supprimer intentionnellement.",
      "Reordenar sirve cuando un escaneo está desordenado o los anexos aparecen antes del informe. Cambia el orden de las páginas existentes sin crear páginas ni eliminarlas intencionadamente."
    ]
  ],
  [
    "لذلك يجب إدخال كل أرقام الصفحات مرة واحدة فقط. إن كنت تريد حذف صفحات أو استخراج مجموعة جزئية، استخدم الأداة المخصصة لذلك بدل إدخال تسلسل ناقص.",
    [
      "Enter each page number exactly once. To remove pages or extract a subset, use the dedicated tool instead of entering an incomplete sequence.",
      "Saisissez chaque numéro exactement une fois. Pour supprimer ou extraire une partie des pages, utilisez l’outil dédié plutôt qu’une séquence incomplète.",
      "Introduce cada número exactamente una vez. Para eliminar o extraer páginas, usa la herramienta correspondiente en lugar de una secuencia incompleta."
    ]
  ],
  [
    "لملف من 3 صفحات،",
    [
      "For a three-page file,",
      "Pour un fichier de trois pages,",
      "Para un archivo de tres páginas,"
    ]
  ],
  [
    "صحيح، لكن",
    [
      "is valid, but",
      "est valide, mais",
      "es válido, pero"
    ]
  ],
  [
    "سيكرر صفحة وينسى أخرى ويجب رفضه.",
    [
      "duplicates one page and omits another, so it must be rejected.",
      "duplique une page et en omet une autre, et doit être refusé.",
      "duplica una página y omite otra, por lo que debe rechazarse."
    ]
  ],
  [
    "راجع بداية ونهاية الملف بعد إعادة الترتيب، لا تعتمد على رسالة نجاح التنزيل.",
    [
      "Check the beginning and end after reordering; do not rely on a download success message.",
      "Vérifiez le début et la fin après réorganisation ; ne vous fiez pas au seul message de téléchargement réussi.",
      "Revisa el principio y final tras reordenar; no confíes solo en el mensaje de descarga correcta."
    ]
  ],
  [
    "احفظ النسخة الأصلية إذا كان المستند يحتوي توقيعًا رقميًا أو استشهادات مرتبطة بأرقام الصفحات.",
    [
      "Keep the original if the document contains a digital signature or references tied to page numbers.",
      "Conservez l’original si le document contient une signature numérique ou des références liées aux numéros de page.",
      "Conserva el original si contiene una firma digital o referencias vinculadas a números de página."
    ]
  ],
  [
    "إعادة الترتيب تتم داخل المتصفح باستخدام صفحات PDF نفسها؛ لا يُرسل الملف إلى خادم DocMivo ولا يتطلب التحويل إلى صور. الملفات كبيرة الحجم قد تحتاج إلى ذاكرة إضافية أثناء المعالجة.",
    [
      "Reordering uses the PDF pages themselves in the browser without sending the file to DocMivo or converting pages to images. Large files may require additional memory.",
      "La réorganisation utilise les pages PDF dans le navigateur, sans envoi vers DocMivo ni conversion en images. Les gros fichiers peuvent nécessiter davantage de mémoire.",
      "La reordenación usa las propias páginas PDF en el navegador, sin enviarlas a DocMivo ni convertirlas en imágenes. Los archivos grandes pueden requerir más memoria."
    ]
  ],
  [
    "أسئلة عن ترتيب الصفحات",
    [
      "Questions about page order",
      "Questions sur l’ordre des pages",
      "Preguntas sobre ordenar páginas"
    ]
  ],
  [
    "هل يمكن حذف الصفحة بترك رقمها خارج الترتيب؟",
    [
      "Can I delete a page by leaving its number out?",
      "Peut-on supprimer une page en omettant son numéro ?",
      "¿Puedo eliminar una página omitiendo su número?"
    ]
  ],
  [
    "لا. هذا الوضع يتطلب إدخال جميع الأرقام مرة واحدة. استخدم «حذف صفحات» لإزالة صفحة.",
    [
      "No. This mode requires every number exactly once. Use Delete Pages to remove a page.",
      "Non. Ce mode exige chaque numéro exactement une fois. Utilisez Supprimer des pages pour en retirer une.",
      "No. Este modo requiere cada número exactamente una vez. Usa Eliminar páginas para quitar una."
    ]
  ],
  [
    "لماذا يُرفض الرقم المكرر؟",
    [
      "Why is a duplicate number rejected?",
      "Pourquoi un numéro en double est-il refusé ?",
      "¿Por qué se rechaza un número duplicado?"
    ]
  ],
  [
    "لمنع إخراج ملف يحتوي صفحة مرتين وصفحة مفقودة من دون قصد.",
    [
      "To prevent accidentally producing a file with one page twice and another missing.",
      "Pour éviter de produire accidentellement un fichier avec une page en double et une autre manquante.",
      "Para evitar generar accidentalmente un archivo con una página duplicada y otra ausente."
    ]
  ],
  [
    "هل يتغير النص داخل الصفحة؟",
    [
      "Does text within a page change?",
      "Le texte d’une page change-t-il ?",
      "¿Cambia el texto dentro de la página?"
    ]
  ],
  [
    "العملية تعيد ترتيب كائنات الصفحات بدل إعادة كتابة النصوص، لكن افتح الملف بعد التنزيل للتحقق.",
    [
      "The operation rearranges page objects rather than rewriting text, but open the downloaded file to verify it.",
      "L’opération réorganise les objets de page plutôt que de réécrire le texte, mais ouvrez le fichier téléchargé pour vérifier.",
      "La operación reordena objetos de página en lugar de reescribir texto, pero abre el archivo descargado para verificarlo."
    ]
  ]
]);

pageSelectionPhrases.set('ترتيب صفحات PDF',['Reorder PDF pages','Réorganiser les pages PDF','Reordenar páginas PDF']);

// Added for the crawlable English tool routes.
pageSelectionPhrases.set("أعد ترتيب صفحات PDF باستخدام تسلسل بسيط للصفحات. بدل تنفيذ الخطوة يدويًا أو تثبيت برنامج كامل، تركز الأداة على مهمة واحدة واضحة وتنفذها مباشرة من المتصفح.",["Reorder PDF pages using a simple page sequence. Instead of doing the task manually or installing a full program, this tool focuses on one clear task and performs it directly in your browser.","Réorganisez les pages PDF à l’aide d’une séquence simple. Au lieu d’effectuer la tâche manuellement ou d’installer un programme complet, cet outil se concentre sur une tâche précise et l’exécute directement dans votre navigateur.","Reordena las páginas del PDF con una secuencia sencilla. En lugar de hacerlo manualmente o instalar un programa completo, esta herramienta se centra en una tarea concreta y la realiza directamente en tu navegador."]);
pageSelectionPhrases.set("استخرج الصفحات التي تحتاجها إلى ملف PDF جديد. بدل تنفيذ الخطوة يدويًا أو تثبيت برنامج كامل، تركز الأداة على مهمة واحدة واضحة وتنفذها مباشرة من المتصفح.",["Extract the pages you need into a new PDF file. Instead of doing the task manually or installing a full program, this tool focuses on one clear task and performs it directly in your browser.","Extrayez les pages dont vous avez besoin dans un nouveau fichier PDF. Au lieu d’effectuer la tâche manuellement ou d’installer un programme complet, cet outil se concentre sur une tâche précise et l’exécute directement dans votre navigateur.","Extrae las páginas que necesitas en un nuevo archivo PDF. En lugar de hacerlo manualmente o instalar un programa completo, esta herramienta se centra en una tarea concreta y la realiza directamente en tu navegador."]);
