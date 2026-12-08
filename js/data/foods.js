/**
 * Catálogo de alimentos.
 * Valores por 100 g (o 100 ml en líquidos). Fuentes: USDA FoodData Central y SMAE.
 *
 * @typedef {Object} Food
 * @property {string} id
 * @property {string} name
 * @property {string} category
 * @property {'protein'|'carb'|'legume'|'veg'|'fruit'|'fat'|'extra'} role
 * @property {number} kcal
 * @property {number} protein   g
 * @property {number} carbs     g
 * @property {number} fiber     g
 * @property {number} sugar     g
 * @property {number} fructose  g
 * @property {number} fat       g
 * @property {number} sodium    mg
 * @property {{grams:number,name:string,plural:string}} unit  medida casera
 * @property {number} sprite    índice en assets/img/foods.png (cuadrícula 7×7)
 * @property {string[]} tags    'gym' | 'run' | 'budget'
 * @property {boolean} liquid
 * @property {string} description
 * @property {string} benefit
 * @property {string[]} recipes
 */

export const CATEGORIES = [
  'Carnes y pescado',
  'Huevo y lácteos',
  'Leguminosas',
  'Cereales y tubérculos',
  'Verduras',
  'Frutas',
  'Grasas',
  'Extras',
];

/** Roles que un menú completo necesita, con el texto que se muestra si faltan. */
export const REQUIRED_ROLES = {
  protein: 'una proteína',
  carb: 'un carbohidrato',
  veg: 'una verdura',
  fruit: 'una fruta',
};

export const TAG_LABELS = { gym: 'Pesas', run: 'Running', budget: 'Económico' };

const UNIT_PLURALS = {
  pieza: 'piezas', clara: 'claras', rebanada: 'rebanadas', scoop: 'scoops',
  cda: 'cdas', cdta: 'cdtas', filete: 'filetes', bistec: 'bistecs', lata: 'latas',
  vaso: 'vasos', taza: 'tazas', 'porción': 'porciones', 'puño': 'puños',
};
const ROLE_CODES = { prot: 'protein', carb: 'carb', leg: 'legume', veg: 'veg', fruit: 'fruit', fat: 'fat', extra: 'extra' };
const TAG_CODES = { g: 'gym', r: 'run', b: 'budget' };
const LIQUIDS = new Set(['leche']);

// id, nombre, categoría, rol, kcal, proteína, carbos, fibra, azúcar, fructosa, grasa, sodio,
// g por medida, medida, sprite, tags (g gym · r running · b barato), qué es, para qué sirve, recetas
const TABLE = [
  ['pollo','Pechuga de pollo',0,'prot',165,31,0,0,0,0,3.6,74,120,'filete',0,'gbr','Carne blanca magra; la proteína más usada en el gym.','Mucha proteína con muy poca grasa: sirve igual para bajar grasa o ganar músculo.',['A la plancha: sazona con limón, ajo y pimienta y cocina 5–6 min por lado.','En tinga: deshebra y guisa con jitomate, cebolla y chipotle.','Al horno a 200 °C por 20 min con paprika y orégano.']],
  ['res','Bistec de res',0,'prot',190,29,0,0,0,0,8,60,120,'bistec',1,'gb','Carne roja con hierro, zinc y vitamina B12.','Hierro y creatina natural; ayuda a la fuerza y a corredores con hierro bajo.',['En sartén muy caliente, 2–3 min por lado.','A la mexicana: picado con jitomate, cebolla y chile.','En fajitas con pimiento y cebolla.']],
  ['molida','Carne molida 90/10',0,'prot',217,26,0,0,0,0,12,72,100,'porción',2,'gb','Res molida con 10 % de grasa.','Proteína rendidora para cocinar en cantidad (meal prep).',['Picadillo con papa y zanahoria.','Hamburguesa casera a la plancha.','Albóndigas en caldillo de jitomate.']],
  ['cerdo','Lomo de cerdo',0,'prot',143,26,0,0,0,0,3.5,57,120,'filete',3,'gb','Corte magro del cerdo, rico en vitamina B1.','Alternativa barata y magra al pollo; la B1 ayuda a usar la energía de los carbos.',['Al horno con jugo de naranja y ajo.','En salsa verde con calabacita.','A la plancha con adobo.']],
  ['atun','Atún en agua',0,'prot',116,26,0,0,0,0,1,247,100,'lata',4,'gbr','Pescado en lata, listo para comer.','Proteína barata y práctica; escúrrelo y enjuágalo para quitarle sal.',['Ensalada con pepino, jitomate, cebolla y limón.','Tostadas horneadas con aguacate.','Sándwich con yogur griego en vez de mayonesa.']],
  ['tilapia','Filete de tilapia',0,'prot',128,26,0,0,0,0,2.7,56,130,'filete',5,'gb','Pescado blanco de sabor suave.','Proteína muy magra y ligera; buena para la cena.',['Empapelada en aluminio con verduras, 15 min al horno.','A la veracruzana con jitomate y aceitunas.','Tacos de pescado a la plancha con col.']],
  ['camaron','Camarón cocido',0,'prot',99,24,0.2,0,0,0,0.3,111,100,'porción',6,'g','Marisco casi sin grasa.','Proteína muy magra; aporta yodo y selenio.',['Al mojo de ajo con poco aceite.','En coctel con jitomate, pepino y limón.','En caldo con verduras.']],
  ['huevo','Huevo',1,'prot',143,12.6,0.7,0,0.4,0,9.5,142,50,'pieza',7,'gbr','Proteína completa y de las más baratas.','Leucina para el músculo, colina y vitamina B12; llena mucho.',['Revueltos con espinaca y jitomate.','Cocidos 10 min para llevar.','Omelette con nopales y queso panela.']],
  ['claras','Claras de huevo',1,'prot',52,10.9,0.7,0,0.7,0,0.2,166,33,'clara',8,'gb','La parte proteica del huevo, sin grasa.','Suben la proteína casi sin calorías; útiles para bajar grasa.',['Revuelve 1 huevo entero con 3 claras.','Hot cakes de avena con claras.','Omelette de verduras.']],
  ['leche','Leche descremada',1,'prot',34,3.4,5,0,5,0,0.1,42,240,'vaso',9,'gbr','Leche sin grasa.','Proteína, calcio y carbos: de lo mejor para recuperarte.',['Licuado con plátano y avena.','Con café o cacao sin azúcar.','Para cocinar la avena.']],
  ['yogur','Yogur griego natural',1,'prot',59,10.2,3.6,0,3.2,0,0.4,36,170,'vaso',10,'gbr','Yogur colado, con el doble de proteína que el normal.','Proteína y probióticos; buena colación o postre.',['Con fresas, avena y canela.','Como aderezo con ajo, pepino y limón.','En lugar de crema en tacos.']],
  ['panela','Queso panela',1,'prot',210,18,3,0,3,0,14,420,40,'rebanada',11,'gb','Queso fresco mexicano, suave.','Proteína y calcio; de los quesos más ligeros.',['Asado en sartén sin aceite.','En cubos en ensalada.','Con nopales asados.']],
  ['frijol','Frijol cocido',2,'leg',132,8.9,23.7,8.7,0.3,0,0.5,1,180,'taza',12,'gbr','Leguminosa básica de la cocina mexicana.','Fibra, hierro y proteína vegetal; da energía que dura.',['De la olla con epazote.','Refritos con muy poco aceite.','En ensalada con elote y jitomate.']],
  ['lenteja','Lentejas cocidas',2,'leg',116,9,20.1,7.9,1.8,0,0.4,2,200,'taza',13,'gbr','Legumbre pequeña que se cuece rápido.','Hierro y ácido fólico; buena proteína vegetal junto con arroz.',['Sopa con zanahoria y jitomate.','Ensalada fría con pepino y limón.','Guisadas con chorizo de pavo.']],
  ['garbanzo','Garbanzo cocido',2,'leg',164,8.9,27.4,7.6,4.8,0,2.6,7,165,'taza',14,'gb','Legumbre versátil, base del hummus.','Proteína vegetal, fibra y mucha saciedad.',['Hummus con limón y ajo.','Tostados al horno con paprika.','En ensalada con atún.']],
  ['arroz','Arroz cocido',3,'carb',130,2.7,28,0.4,0.1,0,0.3,1,150,'taza',15,'gbr','Cereal de digestión rápida.','Energía fácil de digerir antes y después de entrenar.',['A la mexicana con jitomate.','Blanco con verduras.','En bowl con pollo y brócoli.']],
  ['avena','Avena (cruda)',3,'carb',379,13.2,67.7,10.1,1,0,6.5,6,80,'taza',16,'gbr','Cereal integral en hojuelas.','Energía que dura y mucha fibra; ideal para desayunar o antes de entrenar.',['Cocida con leche y canela.','Remojada desde la noche con yogur.','Hot cakes: licúa avena, huevo y plátano.']],
  ['tortilla','Tortilla de maíz',3,'carb',218,5.7,44.6,6.3,0.9,0,2.9,45,30,'pieza',17,'gbr','Maíz nixtamalizado, rico en calcio.','El carbo más accesible; base de tacos y tostadas.',['Tacos de pollo o de bistec.','Tostadas horneadas, sin freír.','Enfrijoladas con poco aceite.']],
  ['papa','Papa cocida',3,'carb',87,1.9,20.1,1.8,0.9,0,0.1,4,150,'pieza',18,'gbr','Tubérculo barato y muy llenador.','Carbos y potasio; de lo que más llena por caloría.',['Gajos al horno con romero.','Puré con leche descremada.','En caldo o picadillo.']],
  ['camote','Camote cocido',3,'carb',90,2,20.7,3.3,6.5,0.5,0.2,36,150,'pieza',19,'gbr','Tubérculo dulce, rico en vitamina A.','Carbo con fibra; muy usado antes de entrenar.',['Asado al horno 40 min.','En puré con canela.','En cubos con pollo.']],
  ['pan','Pan integral',3,'carb',247,13,41,7,6,0.6,3.4,450,30,'rebanada',20,'gbr','Pan de trigo integral.','Carbo práctico para desayunos y antes de entrenar.',['Tostado con aguacate y huevo.','Sándwich de atún.','Con crema de cacahuate y plátano.']],
  ['pasta','Pasta cocida',3,'carb',158,5.8,30.9,1.8,0.6,0,0.9,1,140,'taza',21,'gbr','Pasta de trigo.','Para cargar carbohidratos antes de una carrera larga.',['Con salsa de jitomate y carne molida.','Fría con atún y verduras.','Al ajo con pollo.']],
  ['elote','Elote',3,'carb',96,3.4,21,2.4,4.5,1.9,1.5,1,150,'pieza',22,'gbr','Maíz tierno.','Carbo con fibra; fácil de conseguir en cualquier lugar.',['Hervido con limón y chile.','Esquite con poca mayonesa.','Desgranado en ensalada.']],
  ['brocoli','Brócoli',4,'veg',34,2.8,6.6,2.6,1.7,0.7,0.4,33,90,'taza',23,'gb','Verdura de la familia de la col.','Vitamina C, fibra y mucho volumen con pocas calorías.',['Al vapor 5 min.','Salteado con ajo.','Al horno con limón.']],
  ['espinaca','Espinaca o lechuga',4,'veg',23,2.9,3.6,2.2,0.4,0.1,0.4,79,30,'taza',24,'gb','Hojas verdes.','Hierro, magnesio y nitratos que ayudan al rendimiento.',['En omelette.','Ensalada con fresa.','En licuado verde.']],
  ['nopal','Nopal',4,'veg',16,1.3,3.3,2.2,1.1,0,0.1,21,100,'pieza',25,'gbr','Cactus mexicano comestible.','Fibra que ayuda a controlar el azúcar en sangre; casi sin calorías.',['Asados con queso panela.','Ensalada con jitomate y cebolla.','Con huevo a la mexicana.']],
  ['jitomate','Jitomate',4,'veg',18,0.9,3.9,1.2,2.6,1.4,0.2,5,120,'pieza',26,'gbr','Base de las salsas.','Licopeno y vitamina C; da sabor sin calorías.',['Salsa asada.','Pico de gallo.','En caldillo.']],
  ['zanahoria','Zanahoria',4,'veg',41,0.9,9.6,2.8,4.7,0.6,0.2,69,70,'pieza',27,'gbr','Raíz naranja rica en vitamina A.','Buena para la vista; colación crujiente y barata.',['Bastones con limón y chile.','Al vapor.','Rallada en ensalada.']],
  ['pepino','Pepino',4,'veg',15,0.7,3.6,0.5,1.7,0.9,0.1,2,200,'pieza',28,'gbr','Verdura con 95 % de agua.','Hidrata y da volumen; muy útil para bajar grasa.',['Con limón, sal y chile.','En agua fresca.','En ensalada con atún.']],
  ['pimiento','Pimiento',4,'veg',31,1,6,2.1,4.2,2.3,0.3,4,120,'pieza',29,'gb','Chile dulce de colores.','Más vitamina C que la naranja.',['En fajitas.','Asado en tiras.','Crudo con hummus.']],
  ['cebolla','Cebolla',4,'veg',40,1.1,9.3,1.7,4.2,1.3,0.1,4,110,'pieza',31,'gbr','Bulbo para dar sabor.','Sabor y fibra prebiótica para tu digestión.',['Asada.','En salsas y guisos.','Morada en ensaladas.']],
  ['platano','Plátano',5,'fruit',89,1.1,22.8,2.6,12.2,4.9,0.3,1,120,'pieza',32,'gbr','Fruta rica en potasio.','Energía rápida antes de entrenar o correr; ayuda contra calambres.',['Solo, 30–60 min antes de entrenar.','En licuado con leche.','Congelado y licuado como helado.']],
  ['manzana','Manzana',5,'fruit',52,0.3,13.8,2.4,10.4,5.9,0.2,1,180,'pieza',33,'gbr','Fruta con fibra soluble (pectina).','Llena y es práctica; buena colación.',['En rodajas con crema de cacahuate.','Asada con canela.','Picada en la avena.']],
  ['naranja','Naranja',5,'fruit',47,0.9,11.8,2.4,9.4,2.3,0.1,0,150,'pieza',34,'gbr','Cítrico rico en vitamina C.','Vitamina C para defensas y para absorber el hierro de frijoles y verduras.',['En gajos.','Jugo natural después de correr.','En ensalada.']],
  ['melon','Melón',5,'fruit',34,0.8,8.2,0.9,7.9,1.9,0.2,16,160,'taza',35,'gbr','Fruta con mucha agua.','Hidrata y endulza con pocas calorías.',['En cubos fríos.','Agua fresca sin azúcar.','Con yogur.']],
  ['fresa','Fresa',5,'fruit',32,0.7,7.7,2,4.9,2.4,0.3,1,150,'taza',36,'gb','Fruta baja en azúcar.','Antioxidantes y vitamina C con pocas calorías.',['Con yogur griego.','En la avena.','Licuado con leche.']],
  ['mango','Mango',5,'fruit',60,0.8,15,1.6,13.7,4.7,0.4,1,200,'pieza',37,'gbr','Fruta tropical dulce.','Carbo rápido y vitamina A; bueno para recuperarte.',['Con chile en polvo.','En licuado.','Salsa de mango para pescado.']],
  ['pina','Piña',5,'fruit',50,0.5,13.1,1.4,9.9,2.1,0.1,1,165,'taza',38,'gbr','Fruta tropical con bromelina.','Hidrata; la bromelina podría ayudar con la inflamación.',['Asada.','Con queso panela.','Agua fresca sin azúcar.']],
  ['sandia','Sandía',5,'fruit',30,0.6,7.6,0.4,6.2,3.4,0.2,1,150,'taza',39,'rb','Fruta con 92 % de agua.','Rehidrata después de correr con calor.',['En cubos fríos.','Agua fresca.','Con menta y limón.']],
  ['uvas','Uvas',5,'fruit',69,0.7,18.1,0.9,15.5,8.1,0.2,2,150,'taza',40,'r','Fruta pequeña, fácil de llevar.','Carbo rápido con glucosa y fructosa: útil durante carreras largas.',['Congeladas como snack.','En bolsita para correr.','Con yogur.']],
  ['kiwi','Kiwi',5,'fruit',61,1.1,14.7,3,9,4.4,0.5,3,75,'pieza',41,'g','Fruta ácida muy rica en vitamina C.','Vitamina C y fibra; algunos estudios lo asocian a mejor sueño.',['Partido a la mitad, con cuchara.','En licuado verde.','Con yogur.']],
  ['pera','Pera',5,'fruit',57,0.4,15.2,3.1,9.8,6.2,0.1,1,180,'pieza',42,'gb','Fruta jugosa con mucha fibra.','Llena mucho; buena colación.',['Sola.','Asada con canela.','En la avena.']],
  ['aguacate','Aguacate',6,'fat',160,2,8.5,6.7,0.7,0.1,14.7,7,140,'pieza',43,'gbr','Fruto rico en grasa buena.','Grasas saludables, potasio y fibra.',['En tacos o tostadas.','Guacamole.','En pan tostado con huevo.']],
  ['aceite','Aceite de oliva',6,'fat',884,0,0,0,0,0,100,2,5,'cdta',44,'g','Grasa vegetal saludable.','Para cocinar y aliñar; mídelo: 1 cucharada son unas 120 kcal.',['Para saltear.','Aderezo con limón.','Un chorrito al final.']],
  ['cacahuate','Cacahuate',6,'fat',567,25.8,16.1,8.5,4,0,49.2,18,28,'puño',45,'gbr','Leguminosa con mucha grasa.','Barato y con algo de proteína, pero muy calórico: mídelo.',['Tostados como colación.','Crema casera.','En salsa macha.']],
  ['crema','Crema de cacahuate',6,'fat',588,25,20,6,9,0,50,150,16,'cda',46,'gbr','Cacahuate molido.','Calorías fáciles para ganar músculo; elígela sin azúcar.',['En pan con plátano.','En licuado.','Con manzana.']],
  ['miel','Miel',7,'extra',304,0.3,82.4,0.2,82.1,40.9,0,4,21,'cda',47,'r','Azúcar natural, mitad fructosa.','Carbo rápido para bebidas caseras y para recuperarte.',['Bebida casera con sal.','En la avena.','En té.']],
  ['whey','Proteína en polvo (whey)',7,'prot',380,75,10,0,6,0,5,250,30,'scoop',48,'g','Proteína de suero de leche en polvo.','Forma práctica de completar la proteína; no es obligatoria.',['Con agua o leche después de entrenar.','En hot cakes de avena.','Mezclada en yogur.']],
];

/** @type {ReadonlyArray<Food>} */
export const FOODS = TABLE.map(([
  id, name, cat, role, kcal, protein, carbs, fiber, sugar, fructose, fat, sodium,
  unitGrams, unitName, sprite, tags, description, benefit, recipes,
]) => Object.freeze({
  id, name,
  category: CATEGORIES[cat],
  role: ROLE_CODES[role],
  kcal, protein, carbs, fiber, sugar, fructose, fat, sodium,
  unit: { grams: unitGrams, name: unitName, plural: UNIT_PLURALS[unitName] ?? unitName },
  sprite,
  tags: [...tags].map((t) => TAG_CODES[t]),
  liquid: LIQUIDS.has(id),
  description, benefit, recipes,
}));

export const FOOD_BY_ID = new Map(FOODS.map((f) => [f.id, f]));
export const getFood = (id) => FOOD_BY_ID.get(id);

/** Selecciones rápidas del paso 2. */
export const PRESETS = {
  mx: {
    label: 'Básico mexicano',
    ids: ['pollo','res','atun','huevo','leche','yogur','panela','frijol','arroz','avena','tortilla','papa','pan','elote','nopal','jitomate','brocoli','zanahoria','pepino','cebolla','espinaca','platano','manzana','naranja','melon','aguacate','aceite','cacahuate'],
  },
  eco: {
    label: 'Económico',
    ids: ['pollo','atun','huevo','leche','frijol','lenteja','arroz','avena','tortilla','papa','nopal','jitomate','zanahoria','cebolla','pepino','platano','naranja','sandia','cacahuate','aceite'],
  },
  all: { label: 'Todos', ids: FOODS.map((f) => f.id) },
  none: { label: 'Ninguno', ids: [] },
};
