// Reviewed EN, FR and ES translations for Office, signature and watermark guides.
export const specificGuidePhrases = new Map([
  [
    "تحويلات Office الخادمية متوقفة مؤقتًا",
    [
      "Server-side Office conversions are temporarily paused",
      "Les conversions Office côté serveur sont temporairement suspendues",
      "Las conversiones de Office en el servidor están pausadas temporalmente"
    ]
  ],
  [
    "التوضيحات هنا عن اختلاف الخطوط في تحويل Word وExcel إلى PDF. محرك التحويل الخادمي غير مفعل على DocMivo حاليًا، والمقال لا يقدم خدمة تحويل مباشرة.",
    [
      "This article explains font differences when converting Word and Excel to PDF. DocMivo's server-side conversion engine is currently disabled, so this page does not offer a direct conversion service.",
      "Cet article explique les différences de polices lors de la conversion de Word et Excel en PDF. Le moteur de conversion côté serveur de DocMivo est actuellement désactivé ; cet article ne propose donc pas de conversion directe.",
      "Este artículo explica las diferencias de fuentes al convertir Word y Excel a PDF. El motor de conversión en el servidor de DocMivo está desactivado, por lo que este artículo no ofrece un servicio de conversión directa."
    ]
  ],
  [
    "قراءة دليل Word وPDF",
    [
      "Read the Word and PDF guide",
      "Lire le guide Word et PDF",
      "Leer la guía de Word y PDF"
    ]
  ],
  [
    "عندما ينشئ Word مستندًا بخط غير موجود على جهاز التحويل، يجب على النظام اختيار خط بديل. الاختيار قد يكون جميلًا بصريًا لكنه مختلف في المقاييس، وهذا وحده يكفي لتغيير التفاف الأسطر أو ارتفاع الجدول.",
    [
      "When Word creates a document with a font that is unavailable on the conversion machine, the system must choose a substitute. It may look similar, but different font metrics alone can change line wrapping or table row heights.",
      "Lorsque Word crée un document avec une police absente de l'appareil de conversion, le système doit choisir une police de remplacement. Elle peut sembler similaire, mais des métriques différentes suffisent à modifier les retours à la ligne ou la hauteur des lignes d'un tableau.",
      "Cuando Word crea un documento con una fuente que no está disponible en el equipo de conversión, el sistema debe elegir una alternativa. Puede parecer similar, pero unas métricas distintas bastan para cambiar los saltos de línea o la altura de las filas de una tabla."
    ]
  ],
  [
    "ما معنى metric-compatible؟",
    [
      "What does “metric-compatible” mean?",
      "Que signifie « metric-compatible » ?",
      "¿Qué significa «metric-compatible»?"
    ]
  ],
  [
    "الخط المتوافق في المقاييس يحاول جعل عرض الحروف وارتفاعها قريبًا من الخط الأصلي. أمثلة مفتوحة المصدر تستخدم عادةً كبدائل تشمل Carlito لـCalibri وCaladea لـCambria وArimo لعائلة قريبة من Arial. التشابه لا يعني تطابق شكل الحروف 100%.",
    [
      "A metric-compatible font aims to match the original font's character widths and heights. Common open-source substitutes include Carlito for Calibri, Caladea for Cambria, and Arimo for an Arial-like family. Similar metrics do not mean the glyphs look exactly the same.",
      "Une police compatible en métriques cherche à rapprocher la largeur et la hauteur des caractères de celles de la police d'origine. Parmi les substituts libres courants : Carlito pour Calibri, Caladea pour Cambria et Arimo pour une famille proche d'Arial. Des métriques similaires ne garantissent pas une apparence identique.",
      "Una fuente compatible en métricas intenta aproximar la anchura y la altura de los caracteres de la fuente original. Entre las alternativas de código abierto habituales están Carlito para Calibri, Caladea para Cambria y Arimo para una familia similar a Arial. La similitud métrica no garantiza que los glifos tengan el mismo aspecto."
    ]
  ],
  [
    "Aptos أحدث من Calibri",
    [
      "Aptos is newer than Calibri",
      "Aptos est plus récent que Calibri",
      "Aptos es más reciente que Calibri"
    ]
  ],
  [
    "الإصدارات الحديثة من Office تستخدم Aptos في حالات كثيرة. على خادم لا يملك Aptos، fallback قد ينتقل إلى خط عام لا يحافظ على عرض السطر. لذلك اكتشاف أسماء الخطوط داخل DOCX قبل التحويل مفيد.",
    [
      "Recent Office versions often use Aptos. On a server without Aptos, fallback may select a generic font that does not preserve line width. Identifying the fonts used inside a DOCX before conversion is therefore useful.",
      "Les versions récentes d'Office utilisent souvent Aptos. Sur un serveur qui ne possède pas Aptos, la police de remplacement peut être générique et ne pas préserver la largeur des lignes. Il est donc utile d'identifier les polices du DOCX avant la conversion.",
      "Las versiones recientes de Office suelen utilizar Aptos. En un servidor que no dispone de Aptos, la fuente alternativa puede ser genérica y no conservar la anchura de las líneas. Por eso conviene identificar las fuentes del DOCX antes de convertirlo."
    ]
  ],
  [
    "العربية داخل نفس السطر",
    [
      "Arabic within the same line",
      "L'arabe sur une même ligne",
      "Árabe en la misma línea"
    ]
  ],
  [
    "Word يخزن خصائص منفصلة للخط الغربي وcomplex-script. قد يكون العربي Arial بينما الأرقام أو ID تتبع Aptos. فرض خط واحد على كل السطر يمكن أن يحسن جزءًا ويفسد جزءًا آخر، لذلك المعالجة الدقيقة تفصل النص العربي عن Latin-only runs.",
    [
      "Word stores separate font settings for Western and complex-script text. Arabic may use Arial while numbers or IDs use Aptos. Applying one font to the entire line can improve one part and damage another, so careful processing treats Arabic and Latin-only runs separately.",
      "Word stocke des paramètres de police distincts pour les textes occidentaux et les écritures complexes. L'arabe peut utiliser Arial tandis que les chiffres ou les identifiants utilisent Aptos. Imposer une seule police à toute la ligne peut améliorer une partie et en dégrader une autre ; un traitement précis distingue donc les segments arabes des segments uniquement latins.",
      "Word guarda ajustes de fuente distintos para texto occidental y escrituras complejas. El árabe puede usar Arial mientras que los números o identificadores usan Aptos. Aplicar una sola fuente a toda la línea puede mejorar una parte y perjudicar otra; por eso un tratamiento cuidadoso separa los segmentos árabes de los que solo contienen texto latino."
    ]
  ],
  [
    "كيف نقيس التحسن؟",
    [
      "How do we measure improvement?",
      "Comment mesurons-nous l'amélioration ?",
      "¿Cómo medimos la mejora?"
    ]
  ],
  [
    "التطابق البصري وحده ليس كافيًا. نقارن عدد الصفحات، مقاس كل صفحة، عدد الأسطر ومناطق الالتفاف. إذا تغيرت صفحة واحدة إلى صفحتين، فالبديل أسوأ حتى لو بدا الحرف أجمل.",
    [
      "Visual similarity alone is not enough. We compare page counts, page dimensions, line counts, and wrapping locations. If one page becomes two, the substitute is worse even if the typeface looks nicer.",
      "La ressemblance visuelle ne suffit pas. Nous comparons le nombre et les dimensions des pages, le nombre de lignes et les zones de retour à la ligne. Si une page devient deux pages, la police de remplacement est moins bonne, même si les caractères semblent plus élégants.",
      "La similitud visual no basta. Comparamos el número y el tamaño de las páginas, la cantidad de líneas y los puntos de ajuste. Si una página pasa a ocupar dos, la alternativa es peor aunque la letra parezca más bonita."
    ]
  ],
  [
    "متى تحتاج Word نفسه؟",
    [
      "When do you need Word itself?",
      "Quand avez-vous besoin de Word lui-même ?",
      "¿Cuándo necesitas el propio Word?"
    ]
  ],
  [
    "مستندات publishing المعقدة أو التي تعتمد خطوطًا تجارية خاصة قد لا تتطابق تمامًا خارج Microsoft Office. في هذه الحالات، التصدير من Word على جهاز يملك الخطوط الأصلية يظل المرجع الأقرب.",
    [
      "Complex publishing documents or files that rely on proprietary fonts may not render identically outside Microsoft Office. In these cases, exporting from Word on a device with the original fonts remains the closest reference.",
      "Les documents de publication complexes ou reposant sur des polices commerciales particulières peuvent ne pas être reproduits à l'identique en dehors de Microsoft Office. Dans ces cas, l'export depuis Word sur un appareil disposant des polices d'origine reste la référence la plus fiable.",
      "Los documentos de maquetación compleja o que dependen de fuentes comerciales específicas pueden no reproducirse exactamente fuera de Microsoft Office. En esos casos, exportar desde Word en un equipo que tenga las fuentes originales sigue siendo la referencia más fiable."
    ]
  ],
  [
    "قائمة فحص للمستند قبل تحويله على جهاز آخر",
    [
      "Checklist before converting a document on another device",
      "Liste de vérification avant de convertir un document sur un autre appareil",
      "Lista de comprobación antes de convertir un documento en otro equipo"
    ]
  ],
  [
    "اكتب أسماء الخطوط المستخدمة، وتحقق من وجودها على جهاز التحويل أو من إمكانية تضمينها في المستند.",
    [
      "List the fonts used and check whether they are installed on the conversion device or can be embedded in the document.",
      "Notez les polices utilisées et vérifiez qu'elles sont installées sur l'appareil de conversion ou qu'elles peuvent être incorporées au document.",
      "Anota las fuentes utilizadas y comprueba si están instaladas en el equipo de conversión o si pueden incrustarse en el documento."
    ]
  ],
  [
    "راجع عرض الجداول والصفوف التي تحتوي نصًا عربيًا وإنجليزيًا في السطر نفسه.",
    [
      "Check tables and rows that contain Arabic and English on the same line.",
      "Vérifiez les tableaux et les lignes qui mélangent l'arabe et l'anglais sur une même ligne.",
      "Revisa las tablas y filas que contienen árabe e inglés en la misma línea."
    ]
  ],
  [
    "استخدم فواصل صفحات صريحة قبل العناوين التي لا تريد فصلها عن الفقرة التالية.",
    [
      "Insert explicit page breaks before headings that should stay with the following paragraph.",
      "Insérez des sauts de page explicites avant les titres qui doivent rester avec le paragraphe suivant.",
      "Inserta saltos de página explícitos antes de los encabezados que deben permanecer junto al párrafo siguiente."
    ]
  ],
  [
    "افحص الصور والرؤوس والتذييلات وأرقام الصفحات بعد التصدير.",
    [
      "Check images, headers, footers, and page numbers after export.",
      "Vérifiez les images, les en-têtes, les pieds de page et les numéros de page après l'export.",
      "Comprueba las imágenes, los encabezados, los pies de página y los números de página después de exportar."
    ]
  ],
  [
    "الخط البديل قد يكون قريبًا في الشكل لكنه يختلف في عرض الحروف، فيؤدي إلى التفاف سطر أو انتقال جدول إلى صفحة أخرى. لذلك لا يكفي فحص الصفحة الأولى؛ راجع الصفحات التي تحتوي أطول جدول وأصغر خط. إذا كان المستند رسميًا، افتح PDF الناتج في قارئ آخر وقارن عدد الصفحات وحدود الجداول.",
    [
      "A substitute font may look similar but have different character widths, causing lines to wrap or tables to move to another page. Do not check only the first page: review pages with the longest tables and smallest text. For an official document, open the resulting PDF in another reader and compare page counts and table boundaries.",
      "Une police de remplacement peut sembler proche tout en ayant des caractères de largeur différente, ce qui provoque des retours à la ligne ou déplace un tableau vers une autre page. Ne vérifiez pas seulement la première page : examinez celles qui contiennent les tableaux les plus longs et les caractères les plus petits. Pour un document officiel, ouvrez le PDF obtenu dans un autre lecteur et comparez le nombre de pages et les bordures des tableaux.",
      "Una fuente alternativa puede parecer similar, pero tener caracteres de distinta anchura, lo que provoca saltos de línea o desplaza tablas a otra página. No revises solo la primera página: comprueba las que contienen las tablas más largas y el texto más pequeño. Si el documento es oficial, abre el PDF resultante en otro lector y compara el número de páginas y los bordes de las tablas."
    ]
  ],
  [
    "خدمة تحويل ملفات Office غير مفعّلة حاليًا، لذلك لا ندّعي أن الموقع يحول Word أو Excel في الوقت الحالي. هذه خطوات تحقق عامة لاستخدام محرك تحويل متاح لديك.",
    [
      "The Office file conversion service is currently disabled, so we do not claim that the site converts Word or Excel files at this time. These are general verification steps for a conversion engine available to you.",
      "Le service de conversion des fichiers Office est actuellement désactivé ; nous ne prétendons donc pas que le site convertit Word ou Excel pour le moment. Ces étapes sont des vérifications générales à effectuer avec un moteur de conversion dont vous disposez.",
      "El servicio de conversión de archivos Office está desactivado, por lo que no afirmamos que el sitio convierta archivos Word o Excel actualmente. Estos son pasos generales de comprobación para un motor de conversión que tengas disponible."
    ]
  ],
  [
    "استخدم خطوطًا شائعة للمستندات التي ستتحول على خوادم مختلفة.",
    [
      "Use common fonts for documents that will be converted on different servers.",
      "Utilisez des polices courantes pour les documents qui seront convertis sur différents serveurs.",
      "Utiliza fuentes comunes en documentos que se convertirán en distintos servidores."
    ]
  ],
  [
    "لا تخلط تحسين شكل الخط مع الحفاظ على layout.",
    [
      "Do not confuse improving font appearance with preserving the layout.",
      "Ne confondez pas l'amélioration de l'apparence des caractères avec la préservation de la mise en page.",
      "No confundas mejorar el aspecto de la fuente con conservar el diseño."
    ]
  ],
  [
    "اختبر الجداول وRTL بعد أي تغيير في font mapping.",
    [
      "Test tables and right-to-left layout after any font-mapping change.",
      "Testez les tableaux et la mise en page de droite à gauche après toute modification de correspondance des polices.",
      "Prueba las tablas y la escritura de derecha a izquierda después de cualquier cambio en la asignación de fuentes."
    ]
  ],
  [
    "Excel إلى PDF",
    [
      "Excel to PDF",
      "Excel vers PDF",
      "Excel a PDF"
    ]
  ],
  [
    "وضع صورة توقيع داخل PDF يحقق شكل التوقيع، لكنه ليس بالضرورة توقيعًا رقميًا cryptographic يثبت هوية الموقع وسلامة الملف. فهم الفرق مهم قبل استخدام المستند في إجراء قانوني أو مؤسسي.",
    [
      "Placing a signature image in a PDF gives it the appearance of being signed, but it is not necessarily a cryptographic digital signature that proves the signer's identity and the file's integrity. Understand the difference before using the document in a legal or organizational process.",
      "Insérer une image de signature dans un PDF lui donne l'apparence d'un document signé, mais ne constitue pas nécessairement une signature numérique cryptographique prouvant l'identité du signataire et l'intégrité du fichier. Comprenez cette différence avant d'utiliser le document dans une procédure juridique ou institutionnelle.",
      "Colocar una imagen de firma en un PDF le da apariencia de estar firmado, pero no equivale necesariamente a una firma digital criptográfica que demuestre la identidad del firmante y la integridad del archivo. Comprende la diferencia antes de utilizar el documento en un trámite legal o institucional."
    ]
  ],
  [
    "جهز صورة التوقيع",
    [
      "Prepare the signature image",
      "Préparez l'image de signature",
      "Prepara la imagen de la firma"
    ]
  ],
  [
    "استخدم PNG بخلفية شفافة إذا أمكن. قص الفراغات حول التوقيع حتى يكون التحكم بالحجم دقيقًا. صورة هاتف بخلفية رمادية كبيرة ستجعل النتيجة تبدو كصندوق داخل الصفحة.",
    [
      "Use a PNG with a transparent background if possible. Crop empty space around the signature to control its size precisely. A phone photo with a large gray background may look like a box placed on the page.",
      "Utilisez si possible un PNG avec un fond transparent. Recadrez les espaces vides autour de la signature pour maîtriser sa taille. Une photo prise au téléphone avec un grand fond gris risque d'apparaître comme un rectangle sur la page.",
      "Si es posible, utiliza un PNG con fondo transparente. Recorta el espacio vacío alrededor de la firma para controlar su tamaño con precisión. Una foto del móvil con un fondo gris grande puede parecer un recuadro sobre la página."
    ]
  ],
  [
    "الحجم والموضع",
    [
      "Size and position",
      "Taille et position",
      "Tamaño y posición"
    ]
  ],
  [
    "قارن التوقيع بسطر الاسم المطبوع؛ توقيع ضخم يغطي النص يبدو غير طبيعي. ضعه داخل المساحة المخصصة مع ترك هامش. في النماذج متعددة الصفحات تأكد أنك اخترت الصفحة الصحيحة.",
    [
      "Compare the signature with the printed name line; an oversized signature that covers text looks unnatural. Place it in the designated area with some margin. For multi-page forms, make sure you selected the correct page.",
      "Comparez la signature à la ligne du nom imprimé ; une signature trop grande qui masque le texte paraît anormale. Placez-la dans la zone prévue en laissant une marge. Pour les formulaires de plusieurs pages, vérifiez que vous avez choisi la bonne page.",
      "Compara la firma con la línea del nombre impreso; una firma enorme que tapa el texto resulta poco natural. Colócala en el espacio previsto y deja un margen. En formularios de varias páginas, asegúrate de elegir la página correcta."
    ]
  ],
  [
    "صورة توقيع أم توقيع رقمي؟",
    [
      "Signature image or digital signature?",
      "Image de signature ou signature numérique ?",
      "¿Imagen de firma o firma digital?"
    ]
  ],
  [
    "صورة التوقيع عنصر بصري ويمكن نظريًا نسخه. التوقيع الرقمي يعتمد شهادة ومفاتيح تشفير ويمكنه كشف التعديل بعد التوقيع. إذا كانت الجهة تطلب Digital Signature أو Certificate، مجرد صورة ليست بديلًا.",
    [
      "A signature image is a visual element and can theoretically be copied. A digital signature uses a certificate and cryptographic keys and can reveal changes made after signing. If the recipient requires a Digital Signature or Certificate, an image is not a substitute.",
      "Une image de signature est un élément visuel qui peut théoriquement être copié. Une signature numérique repose sur un certificat et des clés cryptographiques et peut révéler toute modification après signature. Si le destinataire exige une Digital Signature ou un Certificate, une image ne suffit pas.",
      "Una imagen de firma es un elemento visual que, en teoría, puede copiarse. Una firma digital utiliza un certificado y claves criptográficas y puede detectar cambios posteriores a la firma. Si el destinatario exige una Digital Signature o un Certificate, una imagen no es suficiente."
    ]
  ],
  [
    "خصوصية ملف التوقيع",
    [
      "Signature-file privacy",
      "Confidentialité du fichier de signature",
      "Privacidad del archivo de firma"
    ]
  ],
  [
    "صورة توقيعك أصل حساس. لا تتركها في جهاز عام أو مجلد مشارك. إذا كانت الأداة تعالجها محليًا داخل المتصفح فهذا يقلل الحاجة لرفعها، لكن مسؤولية حماية الجهاز والتنزيلات تظل مهمة.",
    [
      "Your signature image is sensitive. Do not leave it on a public device or in a shared folder. Local browser processing reduces the need to upload it, but you are still responsible for protecting your device and downloads.",
      "Votre image de signature est sensible. Ne la laissez pas sur un appareil public ni dans un dossier partagé. Le traitement local dans le navigateur réduit le besoin de l'envoyer, mais vous devez toujours protéger votre appareil et vos téléchargements.",
      "La imagen de tu firma es sensible. No la dejes en un dispositivo público ni en una carpeta compartida. El procesamiento local en el navegador reduce la necesidad de subirla, pero sigues siendo responsable de proteger el dispositivo y las descargas."
    ]
  ],
  [
    "راجع النسخة النهائية",
    [
      "Review the final copy",
      "Vérifiez la version finale",
      "Revisa la copia final"
    ]
  ],
  [
    "افتح PDF بعد الحفظ، كبّر منطقة التوقيع، وتأكد أن الصورة غير مشوشة وأنها لم تتحرك خارج الإطار. احتفظ بنسخة قبل التوقيع للمقارنة.",
    [
      "Open the saved PDF, zoom in on the signature area, and make sure the image is clear and has not moved outside its intended area. Keep a pre-signature copy for comparison.",
      "Ouvrez le PDF après l'enregistrement, agrandissez la zone de signature et vérifiez que l'image est nette et qu'elle n'a pas quitté la zone prévue. Conservez une copie avant signature pour comparaison.",
      "Abre el PDF guardado, amplía la zona de la firma y comprueba que la imagen sea nítida y no se haya desplazado fuera del área prevista. Conserva una copia anterior a la firma para compararla."
    ]
  ],
  [
    "مثال إعداد داخل أداة توقيع PDF",
    [
      "Example setup in the PDF signature tool",
      "Exemple de réglage dans l'outil de signature PDF",
      "Ejemplo de configuración en la herramienta de firma PDF"
    ]
  ],
  [
    "في نموذج من ثلاث صفحات، اختر ملف PDF وصورة توقيع PNG أو JPG، ثم أدخل رقم الصفحة التي تحتوي خانة التوقيع. اختر الموضع الأقرب إلى الخانة واضبط العرض بالنقاط؛ القيمة الافتراضية 150 نقطة ويمكن تعديلها ضمن المجال الذي تسمح به الواجهة. لا تفترض أن أسفل اليمين مناسب لكل نموذج، فقد تكون خانة التوقيع في المنتصف أو أعلى الصفحة.",
    [
      "For a three-page form, choose the PDF and a PNG or JPG signature image, then enter the page number containing the signature field. Select the position closest to the field and set the width in points. The default is 150 points and can be adjusted within the interface's allowed range. Do not assume the bottom-right corner suits every form; the signature field may be centered or near the top.",
      "Pour un formulaire de trois pages, choisissez le PDF et une image de signature PNG ou JPG, puis saisissez le numéro de la page contenant le champ de signature. Choisissez la position la plus proche du champ et réglez la largeur en points. La valeur par défaut est de 150 points et peut être ajustée dans la plage autorisée par l'interface. Ne supposez pas que le coin inférieur droit convient à tous les formulaires : le champ peut se trouver au centre ou en haut de la page.",
      "En un formulario de tres páginas, selecciona el PDF y una imagen de firma PNG o JPG, e introduce el número de la página que contiene el campo de firma. Elige la posición más cercana al campo y ajusta el ancho en puntos. El valor predeterminado es de 150 puntos y puede modificarse dentro del rango permitido por la interfaz. No supongas que la esquina inferior derecha sirve para todos los formularios; el campo puede estar en el centro o en la parte superior."
    ]
  ],
  [
    "فحص الملف الناتج",
    [
      "Check the output file",
      "Vérifier le fichier obtenu",
      "Comprobar el archivo resultante"
    ]
  ],
  [
    "افتح الصفحة المستهدفة وتأكد أن الصورة لم تغطِ الاسم أو التاريخ أو الختم.",
    [
      "Open the target page and make sure the image does not cover the name, date, or stamp.",
      "Ouvrez la page cible et vérifiez que l'image ne masque ni le nom, ni la date, ni le cachet.",
      "Abre la página de destino y asegúrate de que la imagen no tape el nombre, la fecha ni el sello."
    ]
  ],
  [
    "قارن عدد الصفحات قبل العملية وبعدها؛ يجب أن يبقى المستند متعدد الصفحات.",
    [
      "Compare the page count before and after processing; the document should remain multi-page.",
      "Comparez le nombre de pages avant et après le traitement ; le document doit conserver toutes ses pages.",
      "Compara el número de páginas antes y después del proceso; el documento debe seguir teniendo varias páginas."
    ]
  ],
  [
    "افحص وضوح الصورة عند التكبير والطباعة، واحتفظ بنسخة المصدر.",
    [
      "Check image clarity when zoomed in and when printed, and keep the source copy.",
      "Vérifiez la netteté de l'image en zoom et à l'impression, et conservez la copie source.",
      "Comprueba la nitidez de la imagen al ampliarla y al imprimirla, y conserva la copia original."
    ]
  ],
  [
    "الواجهة تضيف صورة إلى صفحة واحدة فقط. لا تنشئ شهادة رقمية ولا تثبت هوية الموقّع، وقد يؤثر تعديل PDF في التوقيعات الرقمية السابقة. إذا طلبت الجهة شهادة أو تحققًا تشفيريًا، استخدم نظام التوقيع المعتمد لديها.",
    [
      "The interface adds an image to one page only. It does not create a digital certificate or verify the signer's identity, and editing a PDF may affect existing digital signatures. If the recipient requires a certificate or cryptographic verification, use its approved signing system.",
      "L'interface ajoute une image à une seule page. Elle ne crée pas de certificat numérique et ne vérifie pas l'identité du signataire ; la modification d'un PDF peut affecter les signatures numériques existantes. Si le destinataire exige un certificat ou une vérification cryptographique, utilisez son système de signature agréé.",
      "La interfaz añade una imagen a una sola página. No crea un certificado digital ni verifica la identidad del firmante, y modificar un PDF puede afectar a las firmas digitales existentes. Si el destinatario exige un certificado o una verificación criptográfica, utiliza su sistema de firma aprobado."
    ]
  ],
  [
    "استخدم PNG شفافًا ومقصوصًا.",
    [
      "Use a cropped PNG with a transparent background.",
      "Utilisez un PNG recadré avec fond transparent.",
      "Usa un PNG recortado con fondo transparente."
    ]
  ],
  [
    "لا تخلط بين صورة التوقيع والتوقيع الرقمي بالشهادة.",
    [
      "Do not confuse a signature image with a certificate-based digital signature.",
      "Ne confondez pas une image de signature avec une signature numérique basée sur un certificat.",
      "No confundas una imagen de firma con una firma digital basada en un certificado."
    ]
  ],
  [
    "احذف صورة التوقيع من الأجهزة العامة بعد الانتهاء.",
    [
      "Remove the signature image from public devices when you are done.",
      "Supprimez l'image de signature des appareils publics après utilisation.",
      "Elimina la imagen de la firma de los dispositivos públicos al terminar."
    ]
  ],
  [
    "إضافة صورة",
    [
      "Add Image",
      "Ajouter une image",
      "Añadir imagen"
    ]
  ],
  [
    "العلامة المائية الجيدة تُفهم دون أن تمنع قراءة المستند. كلمة DRAFT أو CONFIDENTIAL قد تكون مهمة، لكن جعلها داكنة فوق جدول أو توقيع يمكن أن يضر بالنسخة أكثر مما يحميها.",
    [
      "A good watermark communicates its message without making the document hard to read. DRAFT or CONFIDENTIAL may be important, but placing a dark mark over a table or signature can harm the document more than protect it.",
      "Un bon filigrane transmet son message sans empêcher la lecture du document. Les mentions DRAFT ou CONFIDENTIAL peuvent être importantes, mais un filigrane sombre sur un tableau ou une signature peut nuire au document plus qu'il ne le protège.",
      "Una buena marca de agua comunica su mensaje sin dificultar la lectura. DRAFT o CONFIDENTIAL pueden ser importantes, pero una marca oscura sobre una tabla o una firma puede perjudicar el documento más de lo que lo protege."
    ]
  ],
  [
    "حدد الغرض أولًا",
    [
      "Define the purpose first",
      "Définissez d'abord l'objectif",
      "Define primero el objetivo"
    ]
  ],
  [
    "DRAFT تشير إلى حالة المستند، CONFIDENTIAL تنبه لطبيعة الاستخدام، ونسخة مخصصة قد تحمل اسم المستلم. الغرض يحدد مكان العلامة وقوتها. لا تستخدم نصًا عامًا إذا كنت تحتاج تتبع نسخة بعينها.",
    [
      "DRAFT indicates the document's status, CONFIDENTIAL signals how it should be handled, and a personalized copy may include the recipient's name. The purpose determines the watermark's position and strength. Do not use generic text when you need to track a specific copy.",
      "DRAFT indique le statut du document, CONFIDENTIAL signale la nature de son utilisation et une copie personnalisée peut porter le nom du destinataire. L'objectif détermine la position et l'intensité du filigrane. N'utilisez pas un texte générique si vous devez suivre une copie précise.",
      "DRAFT indica el estado del documento, CONFIDENTIAL advierte sobre su uso y una copia personalizada puede incluir el nombre del destinatario. El objetivo determina la posición y la intensidad de la marca. No uses un texto genérico si necesitas identificar una copia concreta."
    ]
  ],
  [
    "الشفافية",
    [
      "Opacity",
      "Opacité",
      "Opacidad"
    ]
  ],
  [
    "الشفافية العالية جدًا تجعل العلامة بلا فائدة، والمنخفضة جدًا تحجب المحتوى. اختبر على أكثر صفحة ازدحامًا وليس صفحة بيضاء. الجداول والرسومات تحتاج علامة أخف من صفحة نص بسيطة.",
    [
      "If the watermark is too transparent it becomes ineffective; if it is too opaque it hides content. Test it on the busiest page, not a blank one. Tables and diagrams need a lighter mark than a simple text page.",
      "Un filigrane trop transparent devient inutile ; trop opaque, il masque le contenu. Testez-le sur la page la plus chargée, pas sur une page blanche. Les tableaux et les graphiques nécessitent un filigrane plus léger qu'une simple page de texte.",
      "Si la marca es demasiado transparente, pierde utilidad; si es demasiado opaca, oculta el contenido. Pruébala en la página más cargada, no en una página en blanco. Las tablas y los gráficos necesitan una marca más suave que una página de texto sencilla."
    ]
  ],
  [
    "الموضع والدوران",
    [
      "Position and rotation",
      "Position et rotation",
      "Posición y rotación"
    ]
  ],
  [
    "علامة قطرية كبيرة شائعة للمسودات. علامة صغيرة في الهامش قد تناسب معرف النسخة. تجنب مناطق التوقيع والأختام والباركود لأن العلامة قد تعوق القراءة أو المعالجة الآلية.",
    [
      "A large diagonal mark is common for drafts. A small mark in the margin may suit a copy identifier. Avoid signatures, stamps, and barcodes because a watermark can interfere with reading or automated processing.",
      "Un grand filigrane diagonal est courant pour les brouillons. Un petit repère dans la marge peut convenir à un identifiant de copie. Évitez les signatures, les cachets et les codes-barres, car le filigrane peut gêner la lecture ou le traitement automatique.",
      "Una marca diagonal grande es habitual en borradores. Una marca pequeña en el margen puede servir como identificador de copia. Evita las zonas de firmas, sellos y códigos de barras, porque la marca puede dificultar la lectura o el procesamiento automático."
    ]
  ],
  [
    "العلامة ليست حماية وصول",
    [
      "A watermark is not access protection",
      "Un filigrane ne contrôle pas l'accès",
      "Una marca de agua no protege el acceso"
    ]
  ],
  [
    "Watermark لا يمنع نسخ الملف أو فتحه. إذا كان الهدف تقييد الوصول، استخدم تشفيرًا وكلمة مرور أو نظام مشاركة بصلاحيات. العلامة أداة سياق وردع بصري وليست بديلًا للأمان.",
    [
      "A watermark does not prevent a file from being copied or opened. To restrict access, use encryption, a password, or a permission-based sharing system. A watermark provides context and visual deterrence; it is not a security control.",
      "Un filigrane n'empêche pas la copie ou l'ouverture du fichier. Pour restreindre l'accès, utilisez le chiffrement, un mot de passe ou un système de partage avec autorisations. Le filigrane apporte un contexte et un effet dissuasif visuel ; il ne remplace pas une mesure de sécurité.",
      "Una marca de agua no impide copiar ni abrir un archivo. Para restringir el acceso, utiliza cifrado, una contraseña o un sistema de uso compartido con permisos. La marca aporta contexto y disuasión visual, pero no sustituye una medida de seguridad."
    ]
  ],
  [
    "مراجعة الطباعة",
    [
      "Check the print result",
      "Vérifiez le rendu à l'impression",
      "Revisa el resultado impreso"
    ]
  ],
  [
    "بعض العلامات تبدو خفيفة على الشاشة لكنها داكنة عند الطباعة. جرّب صفحة واحدة إذا كانت النسخة ستطبع رسميًا.",
    [
      "Some watermarks look light on screen but print much darker. Test one page if the document will be printed for official use.",
      "Certains filigranes paraissent légers à l'écran mais deviennent beaucoup plus foncés à l'impression. Testez une page si le document doit être imprimé officiellement.",
      "Algunas marcas parecen suaves en pantalla, pero salen mucho más oscuras al imprimir. Prueba una página si el documento se imprimirá oficialmente."
    ]
  ],
  [
    "مثال تطبيقي قبل توزيع التقرير",
    [
      "Practical example before distributing a report",
      "Exemple pratique avant de diffuser un rapport",
      "Ejemplo práctico antes de distribuir un informe"
    ]
  ],
  [
    "لنفترض أن لديك تقريرًا من 12 صفحة يضم غلافًا وجدولًا وتوقيعًا وملاحق. ابدأ بعبارة قصيرة مثل DRAFT أو INTERNAL COPY بدل جملة طويلة. جرّب مستوى الشفافية الخفيف أولًا، ثم افتح صفحة الجدول وصفحة التوقيع وصفحة أفقية إن وجدت. إذا حجبت العلامة رقمًا أو ختمًا، خففها أو احتفظ بالنسخة من دون علامة.",
    [
      "Suppose you have a 12-page report with a cover, table, signature, and appendices. Start with a short label such as DRAFT or INTERNAL COPY instead of a long sentence. Try low opacity first, then inspect the table page, signature page, and any landscape page. If the watermark hides a number or stamp, reduce its strength or keep an unmarked copy.",
      "Supposons que vous ayez un rapport de 12 pages comprenant une couverture, un tableau, une signature et des annexes. Commencez par une mention courte comme DRAFT ou INTERNAL COPY plutôt qu'une longue phrase. Essayez d'abord une faible opacité, puis examinez la page du tableau, celle de la signature et toute page en paysage. Si le filigrane masque un numéro ou un cachet, atténuez-le ou conservez une copie sans filigrane.",
      "Supongamos que tienes un informe de 12 páginas con portada, tabla, firma y anexos. Empieza con una etiqueta breve como DRAFT o INTERNAL COPY en lugar de una frase larga. Prueba primero una opacidad baja y revisa la página de la tabla, la de la firma y cualquier página apaisada. Si la marca tapa un número o un sello, reduce su intensidad o conserva una copia sin marca."
    ]
  ],
  [
    "ما الذي تتيحه الأداة الحالية؟",
    [
      "What does the current tool support?",
      "Que permet l'outil actuel ?",
      "¿Qué permite la herramienta actual?"
    ]
  ],
  [
    "تغيير نص العلامة، مثل DRAFT أو CONFIDENTIAL.",
    [
      "Change the watermark text, such as DRAFT or CONFIDENTIAL.",
      "Modifier le texte du filigrane, par exemple DRAFT ou CONFIDENTIAL.",
      "Cambiar el texto de la marca, como DRAFT o CONFIDENTIAL."
    ]
  ],
  [
    "اختيار مستوى الشفافية وحجم الخط من عناصر التحكم.",
    [
      "Choose opacity and font size using the controls.",
      "Choisir l'opacité et la taille de police à l'aide des commandes.",
      "Elegir la opacidad y el tamaño de fuente mediante los controles."
    ]
  ],
  [
    "تطبيق العلامة المائلة على جميع صفحات الملف، وليس على صفحات تختارها منفردة.",
    [
      "Apply the diagonal watermark to every page, not to individually selected pages.",
      "Appliquer le filigrane diagonal à toutes les pages du fichier, et non à des pages sélectionnées individuellement.",
      "Aplicar la marca diagonal a todas las páginas del archivo, no solo a páginas seleccionadas individualmente."
    ]
  ],
  [
    "بعد التنزيل افتح الصفحة الأولى والأخيرة وصفحة مزدحمة، وقارن عدد الصفحات بالأصل. إذا كنت تحتاج علامة في ترويسة صفحة واحدة أو نصًا مختلفًا لكل صفحة، فهذه ليست وظيفة هذه الواجهة. العلامة لا تشفر الملف ولا تمنع نسخه أو فتحه.",
    [
      "After downloading, open the first and last pages and a busy page, then compare the page count with the original. If you need a watermark in the header of one page or different text on each page, this interface does not support that. A watermark does not encrypt the file or prevent copying or opening it.",
      "Après le téléchargement, ouvrez la première et la dernière page ainsi qu'une page chargée, puis comparez le nombre de pages avec l'original. Si vous avez besoin d'un filigrane dans l'en-tête d'une seule page ou d'un texte différent sur chaque page, cette interface ne le permet pas. Un filigrane ne chiffre pas le fichier et n'empêche ni sa copie ni son ouverture.",
      "Después de descargarlo, abre la primera y la última página y otra página con mucho contenido; compara el número de páginas con el original. Si necesitas una marca en el encabezado de una sola página o un texto distinto en cada página, esta interfaz no ofrece esa función. La marca no cifra el archivo ni impide copiarlo o abrirlo."
    ]
  ],
  [
    "استخدم نصًا قصيرًا.",
    [
      "Use short text.",
      "Utilisez un texte court.",
      "Usa un texto breve."
    ]
  ],
  [
    "اختبر على صفحة مزدحمة.",
    [
      "Test it on a busy page.",
      "Testez-le sur une page chargée.",
      "Pruébala en una página con mucho contenido."
    ]
  ],
  [
    "لا تعتبر watermark بديلًا للتشفير أو redaction.",
    [
      "Do not treat a watermark as a substitute for encryption or redaction.",
      "Ne considérez pas un filigrane comme un substitut au chiffrement ou à la rédaction sécurisée.",
      "No consideres una marca de agua como sustituto del cifrado o de la redacción segura."
    ]
  ],
  [
    "إضافة نص",
    [
      "Add Text",
      "Ajouter du texte",
      "Añadir texto"
    ]
  ],
  [
    "خدمة Word إلى PDF غير مفعّلة حاليًا",
    [
      "Word-to-PDF conversion is currently unavailable",
      "La conversion Word vers PDF est actuellement indisponible",
      "La conversión de Word a PDF no está disponible actualmente"
    ]
  ],
  [
    "الدليل هنا يشرح مشكلات الخطوط والجداول وRTL وكيفية التحقق من التحويل، لكنه لا يعني أن خدمة التحويل متاحة الآن على DocMivo. لتحويل DOCX حاليًا استخدم وظيفة تصدير PDF في Word أو LibreOffice على جهازك.",
    [
      "This guide explains font, table, and right-to-left layout issues and how to check a conversion. It does not mean DocMivo currently offers this conversion service. To convert a DOCX now, use the PDF export feature in Word or LibreOffice on your device.",
      "Ce guide explique les problèmes de polices, de tableaux et de mise en page de droite à gauche, ainsi que la vérification d'une conversion. Il ne signifie pas que DocMivo propose actuellement ce service. Pour convertir un DOCX, utilisez la fonction d'export PDF de Word ou LibreOffice sur votre appareil.",
      "Esta guía explica los problemas de fuentes, tablas y diseño de derecha a izquierda, y cómo revisar una conversión. No significa que DocMivo ofrezca actualmente este servicio. Para convertir un DOCX ahora, utiliza la función de exportación a PDF de Word o LibreOffice en tu dispositivo."
    ]
  ],
  [
    "فهم اختلاف الخطوط",
    [
      "Understanding font differences",
      "Comprendre les différences de polices",
      "Entender las diferencias entre fuentes"
    ]
  ],
  [
    "التحويل الجيد من Word إلى PDF ليس نسخ النص فقط؛ هو إعادة رسم تخطيط مستند يعتمد على خطوط، مقاسات، جداول، صور، headers وRTL. أكبر سبب للاختلاف بين جهازين هو الخط: إذا لم يجد محرك التحويل Arial أو Aptos مثلًا، يختار بديلًا وقد يتغير عرض السطر.",
    [
      "A good Word-to-PDF conversion is more than copying text; it must reproduce a layout built from fonts, sizes, tables, images, headers, and right-to-left text. Fonts are a major source of differences between devices: if the conversion engine cannot find Arial or Aptos, it chooses a substitute and line widths may change.",
      "Une bonne conversion de Word vers PDF ne consiste pas seulement à copier le texte : elle doit reproduire une mise en page composée de polices, de tailles, de tableaux, d'images, d'en-têtes et de texte de droite à gauche. Les polices sont une cause majeure de différences entre appareils : si le moteur ne trouve pas Arial ou Aptos, il choisit une police de remplacement et la largeur des lignes peut changer.",
      "Una buena conversión de Word a PDF no consiste solo en copiar texto; debe reproducir un diseño que depende de fuentes, tamaños, tablas, imágenes, encabezados y texto de derecha a izquierda. Las fuentes son una causa importante de diferencias entre equipos: si el motor no encuentra Arial o Aptos, elige una alternativa y puede cambiar la anchura de las líneas."
    ]
  ],
  [
    "لماذا الخط يغيّر التخطيط؟",
    [
      "Why do fonts change the layout?",
      "Pourquoi les polices modifient-elles la mise en page ?",
      "¿Por qué las fuentes cambian el diseño?"
    ]
  ],
  [
    "كل خط له عرض مختلف للحروف حتى عند نفس الحجم. عندما يتسع السطر أو يضيق، قد يلتف النص في مكان آخر، فيتغير ارتفاع صف جدول أو ينتقل سطر لصفحة جديدة. لهذا نركز في الاختبار على عدد الصفحات والتفاف الأسطر، لا على شكل الحرف وحده.",
    [
      "Each font gives characters different widths, even at the same point size. When a line becomes wider or narrower, text may wrap differently, changing a table row's height or pushing a line onto a new page. That is why we test page counts and line wrapping, not just how the letters look.",
      "Chaque police donne aux caractères une largeur différente, même à la même taille. Lorsqu'une ligne s'élargit ou se rétrécit, le texte peut revenir à la ligne ailleurs, modifier la hauteur d'une rangée de tableau ou passer sur une nouvelle page. C'est pourquoi nous vérifions le nombre de pages et les retours à la ligne, pas seulement l'apparence des caractères.",
      "Cada fuente da a los caracteres una anchura distinta, incluso con el mismo tamaño. Cuando una línea se ensancha o se estrecha, el texto puede ajustarse de otra forma, cambiar la altura de una fila de tabla o pasar a una página nueva. Por eso comprobamos el número de páginas y los saltos de línea, no solo el aspecto de las letras."
    ]
  ],
  [
    "العربية وRTL",
    [
      "Arabic and right-to-left layout",
      "Arabe et mise en page de droite à gauche",
      "Árabe y diseño de derecha a izquierda"
    ]
  ],
  [
    "المستند المختلط عربي/إنجليزي أصعب لأن Word قد يستخدم خطًا للـLatin وآخر للـcomplex script داخل نفس السطر. الأرقام وID قد تتبع خطًا مختلفًا عن العربية. محرك تحويل جيد يجب أن يحافظ على الاتجاه ويمنع fallback عشوائي يغير المسافات.",
    [
      "Mixed Arabic and English documents are harder because Word may use one font for Latin text and another for complex scripts on the same line. Numbers and IDs may use a different font from Arabic. A good conversion engine must preserve text direction and avoid random fallback that changes spacing.",
      "Les documents mêlant arabe et anglais sont plus difficiles, car Word peut utiliser une police pour le latin et une autre pour les écritures complexes sur la même ligne. Les chiffres et identifiants peuvent utiliser une police différente de l'arabe. Un bon moteur doit préserver le sens d'écriture et éviter les substitutions aléatoires qui modifient l'espacement.",
      "Los documentos que mezclan árabe e inglés son más difíciles porque Word puede usar una fuente para el texto latino y otra para escrituras complejas en la misma línea. Los números y los identificadores pueden usar una fuente distinta del árabe. Un buen motor debe conservar la dirección del texto y evitar sustituciones aleatorias que cambien el espaciado."
    ]
  ],
  [
    "الجداول والصفوف الثابتة",
    [
      "Tables and fixed rows",
      "Tableaux et lignes de altura fixe",
      "Tablas y filas de altura fija"
    ]
  ],
  [
    "الجداول التي تحتوي عشرات الصفوف تكشف اختلاف الخط بسرعة. إذا زاد ارتفاع النص في header أو خلية، يمكن أن يتغير ارتفاع الجدول كله. راجع حدود الجدول، أرقام الصفوف، والصفحة الأخيرة بعد التحويل.",
    [
      "Tables with dozens of rows reveal font differences quickly. If text in a header or cell becomes taller, the height of the entire table may change. Check table borders, row numbers, and the final page after conversion.",
      "Les tableaux comportant des dizaines de lignes révèlent rapidement les différences de polices. Si le texte d'un en-tête ou d'une cellule devient plus haut, tout le tableau peut changer de hauteur. Vérifiez les bordures, les numéros de ligne et la dernière page après conversion.",
      "Las tablas con decenas de filas revelan rápidamente las diferencias entre fuentes. Si el texto de un encabezado o una celda ocupa más altura, puede cambiar la altura de toda la tabla. Revisa los bordes, los números de fila y la última página después de convertir."
    ]
  ],
  [
    "الـheaders والصور",
    [
      "Headers and images",
      "En-têtes et images",
      "Encabezados e imágenes"
    ]
  ],
  [
    "تأكد أن رأس الصفحة وتذييلها والصور المضمنة ظهرت في مواضعها. العناصر العائمة وText Boxes أصعب من الصور inline، لذلك الملفات المصممة كمنشور قد تحتاج مراجعة أكثر من تقرير عادي.",
    [
      "Make sure headers, footers, and embedded images appear in the right places. Floating objects and text boxes are harder to convert than inline images, so publication-style documents may need more review than ordinary reports.",
      "Vérifiez que les en-têtes, pieds de page et images intégrées apparaissent au bon endroit. Les objets flottants et les zones de texte sont plus difficiles à convertir que les images intégrées au texte ; les documents de type publication peuvent donc nécessiter davantage de vérifications qu'un rapport ordinaire.",
      "Asegúrate de que los encabezados, pies de página e imágenes incrustadas aparezcan en su sitio. Los objetos flotantes y los cuadros de texto son más difíciles de convertir que las imágenes en línea, por lo que los documentos diseñados como publicaciones pueden necesitar más revisión que un informe normal."
    ]
  ],
  [
    "كيف نراجع في DocMivo",
    [
      "How we review in DocMivo",
      "Comment nous vérifions dans DocMivo",
      "Cómo revisamos en DocMivo"
    ]
  ],
  [
    "نختبر مستندات تحتوي عربي وإنجليزي وجداول وصور وheaders، ونقارن عدد الصفحات وأبعادها وعدد أسطر النص ومناطق الالتفاف. إذا أدى تحسين الخط إلى تغيير بنيوي كبير، نفضل النسخة الأكثر استقرارًا بدل فرض استبدال قد يفسد التخطيط.",
    [
      "We test documents containing Arabic, English, tables, images, and headers, then compare page counts and dimensions, text-line counts, and wrapping areas. If a font improvement causes a major structural change, we prefer the more stable version rather than forcing a substitute that could damage the layout.",
      "Nous testons des documents contenant de l'arabe, de l'anglais, des tableaux, des images et des en-têtes, puis comparons le nombre et les dimensions des pages, le nombre de lignes et les zones de retour à la ligne. Si l'amélioration d'une police provoque un changement structurel important, nous préférons la version la plus stable plutôt que d'imposer une substitution qui pourrait dégrader la mise en page.",
      "Probamos documentos con árabe, inglés, tablas, imágenes y encabezados, y comparamos el número y las dimensiones de las páginas, la cantidad de líneas y las zonas de ajuste. Si una mejora de fuente provoca un cambio estructural importante, preferimos la versión más estable en lugar de forzar una sustitución que pueda estropear el diseño."
    ]
  ],
  [
    "حد واقعي",
    [
      "A realistic limit",
      "Une limite réaliste",
      "Un límite realista"
    ]
  ],
  [
    "التطابق 1:1 مع Microsoft Word في كل ملف يحتاج نفس الخطوط ونفس محرك Office تقريبًا. هدف التحويل العملي هو الحفاظ على التخطيط والمحتوى قدر الإمكان، ثم مراجعة المستند الحساس قبل اعتماده.",
    [
      "Achieving a 1:1 match with Microsoft Word for every file requires nearly identical fonts and an Office engine. A practical conversion aims to preserve layout and content as closely as possible, followed by a review of sensitive documents before approval.",
      "Obtenir une reproduction 1:1 de Microsoft Word pour chaque fichier nécessite pratiquement les mêmes polices et le même moteur Office. Une conversion réaliste vise à préserver autant que possible la mise en page et le contenu, puis à vérifier les documents sensibles avant validation.",
      "Lograr una reproducción 1:1 de Microsoft Word para todos los archivos requiere prácticamente las mismas fuentes y el mismo motor de Office. Una conversión práctica intenta conservar el diseño y el contenido lo mejor posible, y después revisar los documentos sensibles antes de aprobarlos."
    ]
  ],
  [
    "فحص المستند العربي قبل تصديره إلى PDF",
    [
      "Check an Arabic document before exporting it to PDF",
      "Vérifier un document arabe avant de l'exporter en PDF",
      "Revisar un documento árabe antes de exportarlo a PDF"
    ]
  ],
  [
    "في المستندات العربية، راجع اتجاه الفقرات والقوائم والأرقام داخل السطر المختلط. تأكد أن الجداول لا تتجاوز الهوامش وأن ارتفاع الصف يسمح بظهور النص كاملًا. لا تستخدم مسافات متكررة لمحاذاة الأعمدة؛ استخدم جدولًا أو إعداد Tab واضحًا حتى لا يتغير التخطيط عند اختلاف الخط.",
    [
      "For Arabic documents, check paragraph and list direction and numbers within mixed-language lines. Make sure tables stay within the margins and row heights show the full text. Do not align columns with repeated spaces; use a table or clear tab stops so font changes do not alter the layout.",
      "Dans les documents arabes, vérifiez le sens des paragraphes et des listes ainsi que les chiffres dans les lignes mixtes. Assurez-vous que les tableaux restent dans les marges et que la hauteur des lignes affiche tout le texte. N'alignez pas les colonnes avec des espaces répétés ; utilisez un tableau ou des tabulations explicites pour éviter que les changements de police modifient la mise en page.",
      "En documentos árabes, revisa la dirección de los párrafos y las listas, así como los números en líneas mixtas. Asegúrate de que las tablas respeten los márgenes y que la altura de las filas muestre todo el texto. No alinees columnas con espacios repetidos; utiliza una tabla o tabulaciones claras para que los cambios de fuente no alteren el diseño."
    ]
  ],
  [
    "ثبّت حجم الورق والهوامش قبل إضافة فواصل الصفحات.",
    [
      "Set the paper size and margins before adding page breaks.",
      "Définissez le format du papier et les marges avant d'ajouter des sauts de page.",
      "Fija el tamaño del papel y los márgenes antes de añadir saltos de página."
    ]
  ],
  [
    "استخدم خطوطًا متاحة أو مضمنة حسب برنامج التصدير.",
    [
      "Use available or embedded fonts, depending on the export application.",
      "Utilisez des polices disponibles ou incorporées selon l'application d'exportation.",
      "Utiliza fuentes disponibles o incrustadas según el programa de exportación."
    ]
  ],
  [
    "افحص الصور والرؤوس والتذييلات بعد التصدير.",
    [
      "Check images, headers, and footers after export.",
      "Vérifiez les images, les en-têtes et les pieds de page après l'export.",
      "Revisa las imágenes, los encabezados y los pies de página después de exportar."
    ]
  ],
  [
    "قارن عدد الصفحات والجدول الأطول والصفحة الأخيرة.",
    [
      "Compare the page count, the longest table, and the final page.",
      "Comparez le nombre de pages, le tableau le plus long et la dernière page.",
      "Compara el número de páginas, la tabla más larga y la última página."
    ]
  ],
  [
    "خدمة تحويل Word إلى PDF غير مفعّلة حاليًا. لا ترفع ملفًا إلى صفحة غير متاحة؛ استخدم برنامجًا موثوقًا لديك واتبع قائمة الفحص أعلاه.",
    [
      "Word-to-PDF conversion is currently disabled. Do not upload a file to an unavailable page; use a trusted application you already have and follow the checklist above.",
      "La conversion Word vers PDF est actuellement désactivée. N'envoyez pas de fichier vers une page indisponible ; utilisez un logiciel fiable dont vous disposez et suivez la liste de vérification ci-dessus.",
      "La conversión de Word a PDF está desactivada actualmente. No subas archivos a una página no disponible; utiliza un programa de confianza que ya tengas y sigue la lista de comprobación anterior."
    ]
  ],
  [
    "استخدم الخطوط الشائعة أو ضمّن الخطوط إذا كانت لديك حقوق ذلك.",
    [
      "Use common fonts, or embed fonts if you have the rights to do so.",
      "Utilisez des polices courantes ou incorporez-les si vous en avez les droits.",
      "Utiliza fuentes comunes o incrusta las fuentes si tienes derecho a hacerlo."
    ]
  ],
  [
    "راجع مستندات RTL والجداول بعد التحويل، خاصة أول وآخر صفحة.",
    [
      "Review right-to-left documents and tables after conversion, especially the first and last pages.",
      "Vérifiez les documents de droite à gauche et les tableaux après conversion, en particulier la première et la dernière page.",
      "Revisa los documentos de derecha a izquierda y las tablas después de convertir, especialmente la primera y la última página."
    ]
  ],
  [
    "لا تحذف DOCX الأصلي حتى تعتمد PDF النهائي.",
    [
      "Do not delete the original DOCX until you have approved the final PDF.",
      "Ne supprimez pas le DOCX d'origine avant d'avoir validé le PDF final.",
      "No elimines el DOCX original hasta aprobar el PDF final."
    ]
  ]
]);
