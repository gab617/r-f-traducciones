// Fuente única del catálogo y de las rutas panorámicas.
// Para agregar una especie, añadila a su región. Su panorama puede ser una
// imagen en public/360/trees/ o un video en public/360/trees/<numero>/
// llamado <numero>videoblancoynegro.mp4, indicado con videoPanoramaOverride.
// Los números con video de color se declaran acá: definen la ruta de color
// y también los árboles marcados en la navegación.
const COLOR_VIDEO_NUMBERS = new Set([1, 2, 4, 9, 15]);
const JPEG_PANORAMA_NUMBERS = new Set([7, 21, 22, 23, 24]);
const PNG_COLOR_IMAGE_NUMBERS = new Set([9]);
const hasColorVideo = (imageNumber) =>
  COLOR_VIDEO_NUMBERS.has(imageNumber);
const colorVideoPath = (imageNumber) =>
  `/360/trees/${imageNumber}/${imageNumber}videocolor.mp4`;
const colorImagePath = (imageNumber) =>
  `/360/trees/${imageNumber}color.${
    PNG_COLOR_IMAGE_NUMBERS.has(imageNumber) ? "png" : "jpeg"
  }`;

const tree = (
  imageNumber,
  id,
  name,
  nameEn,
  scientificName,
  es,
  en,
  hotspots = [],
  panoramaOverride = null,
  colorPanoramaOverride = null,
  videoPanoramaOverride = null
) => ({
  id,
  imageNumber,
  name,
  nameEn,
  scientificName,
  description: { es, en },
  panorama:
    panoramaOverride
    ?? `/360/trees/${imageNumber}.${JPEG_PANORAMA_NUMBERS.has(imageNumber) ? "jpeg" : "png"}`,
  colorPanorama:
    colorPanoramaOverride
    ?? (hasColorVideo(imageNumber)
      ? colorVideoPath(imageNumber)
      : colorImagePath(imageNumber)),
  colorPanoramaFallback: colorImagePath(imageNumber),
  hasColorVideo: hasColorVideo(imageNumber),
  videoPanorama: videoPanoramaOverride,
  hotspots,
});

export const TREE_REGIONS = [
  {
    id: "llanura-troncos-monumentales",
    title: "La llanura de los troncos monumentales",
    trees: [
      tree(
        1,
        "baobab-grandidier",
        "Baobab de Grandidier",
        "Grandidier's Baobab",
        "Adansonia grandidieri",
        `En el sudoeste de Madagascar se alzan algunos de los baobabs más imponentes del mundo. El de Grandidier destaca por su enorme tronco cilíndrico, de corteza grisácea, y su copa extendida, que parece abrirse en todas direcciones.

Durante la estación seca pierde sus hojas, pero, con la llegada de las lluvias, vuelve a cubrirse de follaje compuesto, de tonalidades verde azuladas. Sus grandes flores blancas se abren al atardecer y desprenden un aroma que atrae a visitantes nocturnos, entre ellos murciélagos y pequeños lémures.

Es un árbol que transforma el paisaje y también cobra vida cuando cae la noche.`,
        `In southwestern Madagascar, some of the most imposing baobabs in the world rise above the landscape. Grandidier's baobab stands out for its enormous cylindrical trunk, with its greyish bark, and its wide crown, which seems to spread in every direction.

During the dry season, it sheds its leaves, but with the arrival of the rains, its branches become covered once again with compound foliage in shades of bluish green. Its large white flowers open at dusk and release a fragrance that attracts nocturnal visitors, including bats and small lemurs.

It is a tree that transforms the landscape and comes alive after nightfall.`,
        undefined,
        null,
        undefined,
        "/360/trees/1/1videoblancoynegro.mp4"
      ),
      tree(
        2,
        "baobab-za",
        "Baobab de Za",
        "Za Baobab",
        "Adansonia za",
        `En las regiones más secas del sur de Madagascar crece este baobab de copa redondeada y tronco robusto. Sus hojas, divididas en varios folíolos alargados, aparecen con las lluvias y desaparecen durante la estación seca. Sin embargo, su momento más llamativo llega al caer la noche: grandes flores amarillas y anaranjadas se abren entre las ramas y ofrecen su néctar a los visitantes nocturnos.

En algunas comunidades del sudoeste malgache, sus gruesos troncos también han tenido un uso inesperado: cuando se ahuecan, pueden servir para recoger y conservar agua de lluvia. Así, este árbol no solo forma parte del paisaje, sino también de la historia cotidiana de quienes viven a su alrededor.`,
        `In the drier regions of southern Madagascar, this baobab grows with a rounded crown and a sturdy trunk. Its leaves, divided into several slender leaflets, appear with the rains and disappear during the dry season. Yet its most striking moment comes after sunset, when large yellow and orange flowers open among the branches, offering nectar to visitors of the night.

In some communities of southwestern Madagascar, these massive trunks have also served an unexpected purpose: when hollowed out, they can collect and store rainwater. This tree is therefore more than a familiar presence in the landscape; it is also part of the everyday history of the people who live around it.`
      ),
      tree(
        3,
        "baobab-fony",
        "Baobab de Fony",
        "Fony Baobab",
        "Adansonia fony var. rubrostipa",
        `En los paisajes secos del oeste de Madagascar crece un baobab de aspecto inconfundible. Su tronco, a menudo ensanchado en la base y estrechado bajo las ramas, recuerda la forma de una botella. Su corteza pardo rojiza se desprende en pequeñas láminas, dejando ver distintas tonalidades sobre su superficie.

Sus hojas guardan otro detalle singular: están divididas en pequeños folíolos con bordes dentados. Cuando llega la época de floración, aparecen grandes flores amarillas y anaranjadas que se abren al atardecer y perfuman el aire.`,
        `Across the dry landscapes of western Madagascar grows a baobab with a distinctive appearance. Its trunk, often broad at the base and narrower beneath the branches, resembles a bottle. Its reddish-brown bark peels away in small patches, revealing subtle variations in colour across its surface.

Its leaves hold another unusual detail: they are divided into small leaflets with toothed edges. When the flowering season arrives, large yellow and orange blossoms appear, opening at dusk and filling the air with their fragrance.`
      ),
      tree(
        4,
        "pachypodium-madagascar",
        "Pachypodium de Madagascar",
        "Madagascar Pachypodium",
        "Pachypodium lamerei",
        `Su silueta podría confundirse, a primera vista, con la de una palmera, pero basta acercarse para descubrir algo muy distinto. En los bosques secos del oeste y el sur de Madagascar, este pachypodium desarrolla un tronco erguido, de color gris plateado y cubierto de espinas afiladas. En lo alto, una corona de hojas largas y estrechas completa su peculiar figura.

Cuando alcanza la madurez, puede sorprender con sus flores blancas de cinco pétalos y centro amarillo. Su perfume contrasta con la apariencia áspera de su tronco, como si esta planta guardara una delicadeza inesperada entre sus espinas.`,
        `At first glance, its silhouette might be mistaken for that of a palm tree, but a closer look reveals something quite different. In the dry forests of western and southern Madagascar, this pachypodium develops an upright, silvery-grey trunk covered in sharp spines. At its crown, a cluster of long, narrow leaves completes its unusual shape.

Once mature, it can surprise with white flowers, each with five petals and a yellow centre. Their fragrance contrasts with the rough appearance of its trunk, as though this plant hides an unexpected delicacy among its spines.`
      ),
    ],
  },
  {
    id: "dominio-columnas-vivientes",
    title: "El dominio de las columnas vivientes",
    trees: [
      tree(
        5,
        "secuoya-costera",
        "Secuoya costera",
        "Coast Redwood",
        "Sequoia sempervirens",
        `A lo largo de la costa del Pacífico, desde California hasta el sudoeste de Oregón, se extienden bosques donde algunos árboles parecen perderse entre las nubes. La secuoya costera puede superar los cien metros de altura, sostenida por un tronco recto y una gruesa corteza de tonos rojizos.

En estos bosques, la niebla del océano cumple un papel especial. Sus ramas y hojas capturan parte de esa humedad, que luego llega al suelo en forma de pequeñas gotas. Incluso sus propias hojas pueden absorber directamente parte del agua de la niebla. Así, este gigante encuentra en el aire húmedo una ayuda para atravesar los veranos secos.`,
        `Along the Pacific coast, from California to southwestern Oregon, forests stretch beneath trees that seem to disappear into the clouds. The coast redwood can grow to more than a hundred metres tall, supported by a straight trunk and thick, reddish-brown bark.

In these forests, ocean fog plays a special role. The branches and leaves capture some of its moisture, which eventually reaches the ground as tiny droplets. The leaves can even absorb some of the fog water directly. In this way, these giants find an unexpected source of support in the humid air during the dry summer months.`
      ),
      tree(
        6,
        "abeto-douglas",
        "Abeto de Douglas",
        "Douglas Fir",
        "Pseudotsuga menziesii",
        `En los grandes bosques del oeste de América del Norte se eleva este imponente árbol de copa cónica y ramas extendidas. Sus hojas, finas y flexibles, permanecen verdes durante todo el año, mientras que su corteza cambia con la edad: en los ejemplares jóvenes es lisa y grisácea, pero con el paso del tiempo se vuelve gruesa, rojiza y profundamente agrietada.

Sin embargo, su rasgo más curioso aparece en los conos que cuelgan de sus ramas. Entre sus escamas sobresalen pequeñas brácteas de tres puntas que recuerdan las patas y la cola de un ratón. Es un detalle diminuto que hace inconfundible a este gigante del bosque.`,
        `Throughout the great forests of western North America, this impressive tree rises with a conical crown and spreading branches. Its slender, flexible needles remain green throughout the year, while its bark changes as it matures: smooth and grey on young trees, it becomes thick, reddish-brown and deeply furrowed with age.

Yet its most curious feature can be found in the cones hanging from its branches. Between their scales protrude tiny three-pointed bracts that resemble the legs and tail of a mouse. It is a small detail that makes this forest giant unmistakable.`
      ),
      tree(
        7,
        "picea-sitka",
        "Pícea de Sitka",
        "Sitka Spruce",
        "Picea sitchensis",
        `En las costas húmedas del Pacífico norteamericano crece la mayor de las píceas. La de Sitka se alza en los bosques cercanos al océano, donde los veranos frescos y la niebla mantienen un ambiente húmedo. Su copa es estrecha y sus ramas, a menudo ligeramente caídas, están cubiertas de agujas rígidas y puntiagudas, de tonos verde azulados.

Al observar sus ramas de cerca, aparece otro detalle: sus conos cuelgan hacia abajo y están formados por escamas delgadas y flexibles, de bordes ondulados. Cuando maduran, adquieren tonos marrones y liberan sus pequeñas semillas aladas. Es una especie adaptada para prosperar allí donde la tierra y el océano se encuentran.`,
        `Along the damp shores of the North Pacific, the largest of all spruces grows tall. The Sitka spruce rises in forests near the ocean, where cool summers and coastal fog help maintain a humid environment. Its crown is narrow, and its often slightly drooping branches are covered with stiff, sharply pointed needles in shades of blue-green.

Look closely at its branches and another detail emerges: its cones hang downward, made up of thin, flexible scales with wavy edges. As they mature, they turn brown and release their small, winged seeds. It is a tree well suited to thrive where land and ocean meet.`
      ),
      tree(
        8,
        "tsuga-occidental",
        "Tsuga occidental",
        "Western Hemlock",
        "Tsuga heterophylla",
        `En los bosques húmedos del Pacífico norteamericano crece una conífera de porte elegante y ramas ligeramente caídas. La tsuga occidental desarrolla una copa estrecha y un tronco esbelto, cuya corteza rojiza se vuelve más oscura y profundamente surcada con los años. Sus agujas son pequeñas y planas, de distintos tamaños, y se distribuyen a ambos lados de las ramillas como delicadas plumas. En el reverso presentan dos bandas blanquecinas que contrastan con el verde brillante de la superficie.

Entre sus raíces y en los rincones sombríos del bosque ocurre algo curioso: sus semillas pueden germinar sobre troncos caídos y madera en descomposición, que les ofrecen un lugar propicio para comenzar una nueva vida.`,
        `In the damp forests of the North Pacific, an elegant conifer grows with gently drooping branches. The western hemlock develops a narrow crown and a slender trunk, whose reddish bark becomes darker and deeply furrowed with age. Its needles are small and flat, varying in length and spreading along both sides of the twigs like delicate feathers. Their undersides bear two pale bands that contrast with the glossy green upper surface.

Among the roots and in the shaded corners of the forest, something remarkable takes place: its seeds can germinate on fallen logs and decaying wood, finding a suitable place to begin a new life.`
      ),
    ],
  },
  {
    id: "laberinto-raices-aereas",
    title: "El laberinto de las raíces aéreas",
    trees: [
      tree(
        9,
        "ceiba",
        "Ceiba",
        "Kapok Tree",
        "Ceiba pentandra",
        `En los bosques tropicales de América se alza un árbol cuya presencia transforma el paisaje. La ceiba desarrolla un enorme tronco, sostenido por raíces tabulares que se extienden a su alrededor como grandes paredes naturales. En los ejemplares jóvenes, la corteza puede estar cubierta de espinas cónicas, que van desapareciendo a medida que el árbol madura.

Cuando sus frutos alargados se abren, dejan escapar una abundante fibra sedosa y liviana, conocida como kapok. Entre esta especie de algodón natural quedan suspendidas numerosas semillas, preparadas para viajar con el viento. Así, lo que parece una pequeña nube desprendida del árbol se convierte en un medio para dispersar su descendencia.`,
        `In the tropical forests of the Americas stands a tree whose presence transforms the landscape. The ceiba develops an enormous trunk, supported by spreading buttress roots that extend around its base like great natural walls. Young specimens may have bark covered with conical spines, which gradually disappear as the tree matures.

When its elongated fruits split open, they release an abundance of soft, lightweight fibres known as kapok. Numerous seeds remain suspended among this natural cotton-like material, ready to travel with the wind. What looks like a small cloud drifting away from the tree becomes a remarkable means of spreading its next generation.`
      ),
      tree(
        10,
        "castana-amazonica",
        "Castaña amazónica",
        "Brazil Nut Tree",
        "Bertholletia excelsa",
        `En las profundidades de la selva amazónica crece un árbol que guarda sus frutos como pequeños cofres de madera. La castaña amazónica desarrolla una copa elevada y produce grandes cápsulas redondeadas, cuya cubierta es tan dura que sus semillas no pueden salir por sí solas. Al caer al suelo, estos frutos esperan la visita de animales como los agutíes, capaces de roer su resistente envoltura y extraer las preciadas semillas.

Sus flores también esconden una particularidad: necesitan abejas grandes y fuertes para que estas puedan acceder a su interior y realizar la polinización. En este árbol, la vida de sus frutos está estrechamente ligada a la de los demás habitantes de la selva.`,
        `Deep in the Amazon rainforest grows a tree that keeps its fruits like little wooden chests. The Brazil nut tree develops a high-reaching crown and produces large, rounded capsules with such a hard outer shell that their seeds cannot escape on their own. Once the fruits fall to the forest floor, they await visits from animals such as agoutis, which can gnaw through the tough covering to reach the valuable seeds.

Its flowers hold another remarkable feature: they require large, strong bees to reach their inner structures and pollinate them. In this tree, the life of its fruits is closely connected to the other inhabitants of the rainforest.`
      ),
      tree(
        11,
        "arbol-del-caucho",
        "Árbol del caucho",
        "Rubber Tree",
        "Hevea brasiliensis",
        `En las selvas tropicales de Sudamérica crece un árbol cuyo interior guarda un recurso extraordinario. Bajo su corteza circula un látex blanco y lechoso que puede recogerse mediante pequeñas incisiones, sin necesidad de talar el árbol. Durante generaciones, este líquido ha sido la materia prima para obtener el caucho natural, un material flexible que transformó numerosos aspectos de la vida cotidiana.

Pero sus particularidades no terminan allí. Sus frutos están formados por tres lóbulos leñosos que, al secarse, pueden abrirse de golpe y lanzar sus semillas a cierta distancia. Es una manera sorprendente de dispersar su descendencia por el bosque.`,
        `In the tropical forests of South America grows a tree whose interior holds an extraordinary resource. Beneath its bark flows a milky white latex that can be collected through small cuts, without having to fell the tree. For generations, this liquid has provided the raw material for natural rubber, a flexible substance that transformed many aspects of everyday life.

But its unusual qualities do not end there. Its fruits are made up of three woody sections that can suddenly split apart as they dry, sending their seeds flying some distance away. It is a surprising way of scattering its next generation throughout the forest.`
      ),
      tree(
        12,
        "higueron-amazonico",
        "Higuerón amazónico",
        "Amazonian Fig",
        "Ficus insipida",
        `En los bosques tropicales de América crece este higuerón de copa amplia y hojas verdes y brillantes, atravesadas por nervaduras amarillentas. Su relación con los demás árboles puede tomar un rumbo inesperado: algunas semillas germinan en las ramas de un árbol vecino y comienzan allí su crecimiento. Desde lo alto, sus raíces aéreas descienden lentamente hasta alcanzar el suelo, formando una red que puede envolver el tronco que les sirvió de apoyo.

Con el tiempo, esas raíces se engrosan y se unen, creando estructuras de aspecto laberíntico. Lo que comenzó como una pequeña semilla suspendida entre las ramas puede terminar convertido en un árbol de presencia imponente.`,
        `Throughout the tropical forests of the Americas grows this fig tree, with its broad crown and glossy green leaves crossed by yellowish veins. Its relationship with other trees can take an unexpected turn: some seeds germinate on the branches of a neighbouring tree and begin growing there. From above, its aerial roots slowly descend until they reach the ground, forming a network that can surround the trunk that once supported it.

Over time, these roots thicken and join together, creating structures with a maze-like appearance. What began as a tiny seed suspended among the branches can eventually become an imposing tree.`
      ),
    ],
  },
  {
    id: "valles-floraciones",
    title: "Los valles de las floraciones",
    trees: [
      tree(
        13,
        "cerezo-japones",
        "Cerezo japonés",
        "Japanese Flowering Cherry",
        "Prunus serrulata",
        `Cuando llega la primavera a los paisajes de Asia oriental, las ramas de este cerezo se cubren de flores blancas y rosadas que parecen formar delicadas nubes sobre su copa. Sus flores aparecen agrupadas y, según la variedad, pueden ser sencillas o presentar numerosos pétalos. El follaje, de bordes finamente dentados, acompaña la floración y más tarde adquiere tonalidades amarillas, rojizas o bronceadas antes de caer.

Después de las flores llegan pequeños frutos oscuros, semejantes a cerezas. Aunque su belleza suele durar poco, ese breve espectáculo ha inspirado durante generaciones una de las celebraciones primaverales más conocidas de Japón: el hanami, la tradición de contemplar las flores.`,
        `When spring arrives in the landscapes of East Asia, the branches of this cherry tree become covered with white and pink blossoms that seem to form delicate clouds above its crown. Its flowers grow in clusters and, depending on the variety, may be single or have numerous petals. The finely toothed leaves accompany the bloom and later take on shades of yellow, red or bronze before falling.

Small, dark fruits, resembling cherries, appear after the flowers. Although their beauty lasts only a short time, this brief spectacle has inspired one of Japan's best-known spring traditions for generations: hanami, the custom of gathering to admire the blossoms.`
      ),
      tree(
        14,
        "magnolia-del-sur",
        "Magnolia del sur",
        "Southern Magnolia",
        "Magnolia grandiflora",
        `En los bosques húmedos del sudeste de Estados Unidos crece una magnolia que conserva su follaje durante todo el año. Sus hojas grandes y coriáceas tienen una superficie verde oscura y brillante, mientras que el reverso puede presentar suaves tonalidades cobrizas.

Sus flores son difíciles de pasar por alto: grandes, blancas y muy fragantes, se abren entre las ramas como delicadas copas. Pero su espectáculo continúa después de la floración. Sus frutos, de aspecto semejante al de una pequeña piña, maduran hasta adquirir tonos rojizos y dejan asomar semillas de un rojo intenso, suspendidas de finos filamentos. Incluso cuando las flores desaparecen, la magnolia todavía guarda una sorpresa.`,
        `In the humid woodlands of the southeastern United States grows a magnolia that keeps its foliage throughout the year. Its large, leathery leaves have a glossy dark green surface, while their undersides may display soft coppery-brown tones.

Its flowers are hard to overlook: large, white and richly fragrant, they open among the branches like delicate cups. Yet the display continues after flowering. Its cone-like fruits mature into reddish structures, revealing vivid red seeds suspended from fine threads. Even after the blossoms have disappeared, the magnolia still has another surprise to offer.`
      ),
      tree(
        15,
        "jacaranda",
        "Jacarandá",
        "Jacaranda",
        "Jacaranda mimosifolia",
        `Originario de Sudamérica, el jacarandá transforma el paisaje cuando sus ramas se cubren de grandes conjuntos de flores azul violáceas. Su copa extendida y su delicado follaje, dividido en numerosos folíolos pequeños, le dan una apariencia ligera, casi como la de un helecho convertido en árbol.

Durante la floración, las flores tubulares se agrupan en racimos que destacan entre las ramas y, en ocasiones, aparecen cuando el follaje todavía es escaso. Después llegan sus frutos: cápsulas leñosas, redondeadas y aplanadas que, al abrirse, revelan numerosas semillas aladas. Con ellas, el viento participa en la expansión de este árbol mucho más allá de su lugar de origen.`,
        `Native to South America, the jacaranda transforms the landscape when its branches become covered with large clusters of blue-violet flowers. Its spreading crown and delicate foliage, divided into numerous tiny leaflets, give it a light appearance, almost like a fern transformed into a tree.

During flowering, its trumpet-shaped blossoms gather in clusters that stand out among the branches and sometimes appear while the foliage is still sparse. Later, its fruits develop into rounded, flattened woody capsules. When they open, they reveal numerous winged seeds, allowing the wind to carry them far beyond the tree's original home.`
      ),
      tree(
        16,
        "roble-flores-rosadas",
        "Roble de flores rosadas",
        "Rosy Trumpet Tree",
        "Tabebuia rosea",
        `En los paisajes tropicales de América crece un árbol que anuncia su floración con una transformación espectacular. Durante la estación seca puede perder gran parte de sus hojas y cubrir sus ramas de grandes flores en forma de trompeta, cuyos tonos van del rosa intenso al rosa pálido y, en ocasiones, casi blanco.

Sus hojas están divididas en cinco folíolos que se abren desde un mismo punto, formando una figura semejante a una mano. Cuando las flores se marchitan, aparecen largas cápsulas colgantes que, al madurar, se abren y liberan semillas provistas de alas. Así, después de vestir sus ramas de color, el árbol confía al viento la tarea de extender su descendencia.`,
        `Across the tropical landscapes of the Americas grows a tree that announces its flowering season with a spectacular transformation. During the dry season, it may shed much of its foliage and cover its branches with large trumpet-shaped flowers, ranging from deep pink to pale pink and, at times, almost white.

Its leaves are divided into five leaflets that spread from a single point, forming a shape reminiscent of an open hand. Once the flowers fade, long hanging capsules appear. As they mature, they split open and release winged seeds. After dressing its branches in colour, the tree entrusts the wind with the task of carrying its next generation onward.`
      ),
    ],
  },
  {
    id: "territorio-arboles-antiguos",
    title: "El territorio de los árboles antiguos",
    trees: [
      tree(
        17,
        "olivo",
        "Olivo",
        "Olive Tree",
        "Olea europaea",
        `En las tierras bañadas por el sol del Mediterráneo crece un árbol cuya presencia acompaña a las civilizaciones desde hace miles de años. El olivo desarrolla troncos de formas retorcidas y ramas irregulares que, con el paso del tiempo, adquieren una apariencia casi escultórica. Sus hojas estrechas y resistentes conservan el verde durante todo el año, con un reverso plateado que brilla cuando las mueve el viento.

En primavera aparecen pequeñas flores blanquecinas, agrupadas entre las hojas. De ellas nacen las aceitunas, frutos carnosos que cambian del verde a tonalidades violáceas y oscuras al madurar. De su pulpa se obtiene uno de los productos más característicos de la cultura mediterránea: el aceite de oliva.`,
        `Across the sunlit lands of the Mediterranean grows a tree whose presence has accompanied civilisations for thousands of years. The olive develops twisted trunks and irregular branches that, over time, take on an almost sculptural appearance. Its narrow, resilient leaves remain green throughout the year, with silvery undersides that shimmer whenever the wind moves through the branches.

In spring, small whitish flowers appear in clusters among the foliage. These develop into fleshy fruits that change from green to purplish and darker shades as they ripen. From their pulp comes one of the most characteristic products of Mediterranean culture: olive oil.`
      ),
      tree(
        18,
        "alcornoque",
        "Alcornoque",
        "Cork Oak",
        "Quercus suber",
        `En los bosques abiertos del Mediterráneo occidental crece un roble de aspecto inconfundible. Su tronco está protegido por una gruesa corteza grisácea y profundamente agrietada: el corcho, un material ligero y elástico que actúa como aislante frente al calor y ayuda a proteger al árbol de los incendios.

Esta corteza tiene una particularidad extraordinaria: puede extraerse cuidadosamente sin derribar el árbol, que vuelve a producir una nueva capa con el paso de los años. Sus hojas permanecen verdes durante gran parte del año y sus frutos son bellotas, como los de otros robles. Así, el alcornoque ofrece mucho más que sombra: su propia corteza se convierte en un recurso renovable que ha acompañado durante siglos a las comunidades mediterráneas.`,
        `In the open woodlands of the western Mediterranean grows an oak with an unmistakable appearance. Its trunk is protected by thick, deeply fissured greyish bark: cork, a lightweight and elastic material that acts as insulation against heat and helps protect the tree from wildfires.

This bark has an extraordinary quality: it can be carefully harvested without cutting down the tree, which gradually grows a new layer over the years. Its leaves remain green throughout much of the year, and its fruits are acorns, like those of other oaks. The cork oak therefore offers much more than shade: its own bark becomes a renewable resource that has supported Mediterranean communities for centuries.`
      ),
      tree(
        19,
        "cipres-mediterraneo",
        "Ciprés mediterráneo",
        "Mediterranean Cypress",
        "Cupressus sempervirens",
        `Su figura es una de las más reconocibles del paisaje mediterráneo: un árbol alto y esbelto, de follaje verde oscuro, que parece elevarse hacia el cielo como una columna. Esta silueta estrecha es especialmente característica de las formas cultivadas, aunque en estado natural también puede desarrollar ramas extendidas y una copa más abierta.

Sus pequeñas hojas, semejantes a escamas, se agrupan densamente alrededor de las ramillas y permanecen verdes durante todo el año. Entre ellas aparecen conos redondeados y leñosos que comienzan siendo verdes y adquieren tonos marrones al madurar. Resistente a los períodos secos y profundamente ligado a la historia de la región, el ciprés se ha convertido en un símbolo perdurable de muchos paisajes mediterráneos.`,
        `Its shape is one of the most recognisable features of the Mediterranean landscape: a tall, slender tree with dark green foliage that seems to rise like a column towards the sky. This narrow silhouette is especially characteristic of cultivated forms, although wild trees can also develop spreading branches and a more open crown.

Its tiny, scale-like leaves grow densely around the twigs and remain green throughout the year. Among them appear rounded, woody cones that begin green and turn brown as they mature. Well adapted to dry periods and deeply connected to the history of the region, the cypress has become a lasting symbol of many Mediterranean landscapes.`
      ),
      tree(
        20,
        "pino-pinonero",
        "Pino piñonero",
        "Stone Pine",
        "Pinus pinea",
        `En las costas y colinas del Mediterráneo se levanta este pino de tronco alto y copa amplia, cuyas ramas se extienden en la parte superior hasta formar una silueta semejante a una sombrilla. Su corteza gruesa, de tonos anaranjados y pardos, se divide con los años en grandes placas irregulares, mientras que sus agujas crecen agrupadas de a dos.

Pero su mayor tesoro permanece oculto dentro de sus conos. Allí se desarrollan los piñones, semillas comestibles apreciadas desde la antigüedad. Cada cono necesita alrededor de tres años para completar su maduración, un proceso lento que convierte a estas semillas en un fruto muy esperado. Bajo su copa extendida, el pino piñonero reúne una de las formas más características y generosas del paisaje mediterráneo.`,
        `Along the coasts and hills of the Mediterranean rises this pine, with a tall trunk and a broad crown whose upper branches spread out to form an umbrella-like silhouette. Its thick bark, in shades of orange and brown, breaks into large, irregular plates as it ages, while its needles grow in pairs.

Yet its greatest treasure remains hidden inside its cones. There, the edible seeds known as pine nuts develop, valued since ancient times. Each cone takes around three years to reach full maturity, making these seeds the result of a remarkably slow process. Beneath its spreading crown, the stone pine brings together one of the most distinctive and generous forms of the Mediterranean landscape.`
      ),
    ],
  },
  {
    id: "fronteras-del-viento",
    title: "Las fronteras del viento",
    trees: [
      tree(
        21,
        "pehuen",
        "Pehuén",
        "Pehuén (Monkey Puzzle Tree)",
        "Araucaria araucana",
        `En las laderas de los Andes del sur de Chile y Argentina se alza el pehuén, una conífera de silueta inconfundible. Su tronco recto sostiene ramas dispuestas en pisos horizontales, mientras que sus hojas rígidas, gruesas y puntiagudas se superponen unas sobre otras hasta cubrir las ramas como pequeñas escamas verdes.

Sus grandes conos femeninos pueden alcanzar dimensiones sorprendentes y guardan en su interior numerosas semillas comestibles: los piñones. Durante generaciones, estas semillas han sido un alimento fundamental para comunidades indígenas de la región, especialmente para el pueblo mapuche-pehuenche. Así, el pehuén no solo define el paisaje andino, sino que también forma parte de una profunda relación entre el bosque y quienes lo habitan.`,
        `On the slopes of the southern Andes in Chile and Argentina stands the pehuén, a conifer with an unmistakable silhouette. Its straight trunk supports horizontal branches arranged in distinct tiers, while its stiff, thick and sharply pointed leaves overlap one another, covering the branches like small green scales.

Its large female cones can reach impressive dimensions and hold numerous edible seeds known as piñones. For generations, these seeds have been an important food source for Indigenous communities in the region, especially the Mapuche-Pehuenche people. The pehuén therefore does more than shape the Andean landscape: it is also part of a deep relationship between the forest and the people who live alongside it.`
      ),
      tree(
        22,
        "pino-longevo",
        "Pino longevo",
        "Great Basin Bristlecone Pine",
        "Pinus longaeva",
        `En las alturas rocosas del oeste de Estados Unidos crece uno de los árboles más longevos del planeta. El pino longevo habita montañas donde el frío, el viento y la escasez de agua limitan el crecimiento de la vegetación. Su tronco, a menudo retorcido y de aspecto antiguo, puede conservar grandes sectores de madera desnuda, mientras pequeñas porciones de corteza siguen manteniendo vivo al árbol.

Crece tan lentamente que sus agujas pueden permanecer en las ramas durante muchos años. Algunos ejemplares han superado los cinco mil años de edad y han atravesado incontables generaciones humanas sin abandonar las laderas donde comenzaron a crecer. En este paisaje austero, su resistencia parece estar escrita directamente en la madera.`,
        `High in the rocky mountains of the western United States grows one of the longest-living trees on the planet. The bristlecone pine inhabits elevations where cold, wind and limited water restrict the growth of vegetation. Its trunk is often twisted and weathered in appearance, with large sections of bare wood while small portions of living bark continue to sustain the tree.

It grows so slowly that its needles can remain on the branches for many years. Some individuals have lived for more than five thousand years, enduring countless human generations without leaving the mountain slopes where they first took root. In this austere landscape, its resilience seems to be written directly into the wood.`
      ),
      tree(
        23,
        "alerce-patagonico",
        "Alerce patagónico",
        "Patagonian Cypress",
        "Fitzroya cupressoides",
        `En los bosques húmedos del sur de Chile y Argentina crece un gigante de corteza rojiza y profundamente agrietada. El alerce patagónico puede desarrollar un tronco monumental, mientras sus pequeñas hojas escamosas se disponen alrededor de las ramillas en delicados grupos de tres.

Su crecimiento es extraordinariamente lento y algunos ejemplares han vivido durante más de tres mil seiscientos años. A lo largo de ese tiempo, su corteza fibrosa y sus ramas han soportado siglos de lluvia, viento y cambios en el bosque. Aunque su madera fue muy apreciada y su explotación redujo numerosas poblaciones, hoy es una especie protegida y amenazada. Su presencia recuerda que algunos de los grandes tesoros de la Patagonia necesitan siglos para desarrollarse.`,
        `In the humid forests of southern Chile and Argentina grows a giant with reddish-brown, deeply furrowed bark. The Patagonian cypress can develop a monumental trunk, while its tiny, scale-like leaves are arranged around the twigs in delicate groups of three.

Its growth is extraordinarily slow, and some individuals have lived for more than three thousand six hundred years. Over that time, its fibrous bark and branches have endured centuries of rain, wind and changes in the surrounding forest. Although its timber was once highly prized and logging reduced many populations, the species is now protected and threatened. Its presence is a reminder that some of Patagonia's greatest natural treasures take centuries to develop.`
      ),
      tree(
        24,
        "lenga",
        "Lenga",
        "Lenga Beech",
        "Nothofagus pumilio",
        `En los bosques australes de los Andes, la lenga acompaña las montañas desde los valles hasta las laderas expuestas al viento. En los sitios más protegidos puede crecer como un árbol de tronco recto y copa amplia; a mayor altura, donde las condiciones se vuelven más duras, adopta formas bajas y retorcidas, casi pegadas al terreno.

Sus hojas pequeñas y dentadas ofrecen uno de los espectáculos más hermosos del otoño patagónico: antes de caer, cambian del verde a tonos amarillos, anaranjados y rojizos. Con la llegada del frío, las ramas quedan desnudas y revelan su estructura. Cuando vuelve la primavera, el follaje renace y cubre nuevamente las laderas. La lenga transforma el paisaje al ritmo de las estaciones.`,
        `In the southern forests of the Andes, the lenga beech accompanies the mountains from sheltered valleys to wind-exposed slopes. In more protected places, it can grow into a tree with a straight trunk and broad crown; at higher elevations, where conditions become harsher, it takes on low, twisted forms close to the ground.

Its small, toothed leaves create one of the most beautiful sights of the Patagonian autumn: before falling, they change from green to shades of yellow, orange and red. With the arrival of colder weather, the branches stand bare, revealing their structure. When spring returns, fresh foliage emerges and covers the slopes once again. The lenga transforms the landscape with the rhythm of the seasons.`
      ),
    ],
  },
];

export const TREE_COUNT = TREE_REGIONS.reduce(
  (total, region) => total + region.trees.length,
  0
);
