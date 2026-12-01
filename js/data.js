/* ==========================================================================
   data.js — Catálogo de partida del Panel de Gestión EMAIAP
   --------------------------------------------------------------------------
   Copia de la versión actual de data/products.json de la tienda (con el
   número de WhatsApp incluido). Solo es el punto de partida del panel:
   cuando el panel se conecta al repositorio real, el catálogo vivo se
   lee directamente desde GitHub.
   ========================================================================== */

var SEED_CATALOG = {
  "categories": [
    {
      "id": "carnicos",
      "name": "Productos Cárnicos",
      "order": 1,
      "description": "Oferta de productos cárnicos de la empresa. Precios en Moneda Nacional (CUP)."
    },
    {
      "id": "carnicos-mpa",
      "name": "Cárnicos — Materia Prima Adquirida",
      "order": 2,
      "description": "Productos cárnicos con materia prima adquirida o de sobrecumplimiento."
    },
    {
      "id": "lacteos-dulces",
      "name": "Lácteos, Dulces y Conservas",
      "order": 3,
      "description": "Producción de la mini industria láctea, dulces y conservas."
    },
    {
      "id": "lacteos-mpa",
      "name": "Lácteos — Materia Prima Adquirida",
      "order": 4,
      "description": "Productos de la mini industria láctea, dulces y conservas con materia prima adquirida o de sobrecumplimiento."
    },
    {
      "id": "agropecuarios",
      "name": "Productos Agropecuarios",
      "order": 5,
      "description": "Viandas, hortalizas, frutas, granos y otros. Oferta pendiente de concertación: los precios pueden variar."
    },
    {
      "id": "servicios",
      "name": "Servicios",
      "order": 6,
      "description": "Servicios de la empresa. No se añaden al carrito: debe coordinar horario y detalles con anticipación llamando a los números de contacto."
    }
  ],
  "products": [
    {
      "id": "carn-ternilla",
      "name": "Ternilla",
      "price": 200,
      "category": "carnicos",
      "unit": "KG",
      "description": "Carne de res joven en cortes listos para elaborar."
    },
    {
      "id": "carn-hueso-rojo",
      "name": "Hueso Rojo",
      "price": 200,
      "category": "carnicos",
      "unit": "KG",
      "description": "Hueso de res con médula roja, ideal para caldos y sopas."
    },
    {
      "id": "carn-hueso-blanco",
      "name": "Hueso Blanco",
      "price": 100,
      "category": "carnicos",
      "unit": "KG",
      "description": "Hueso de res para caldos, precio por kilogramo."
    },
    {
      "id": "carn-patas",
      "name": "Patas",
      "price": 15,
      "category": "carnicos",
      "unit": "KG",
      "description": "Patas de res, base para caldos y gelatinas naturales."
    },
    {
      "id": "carn-masa-hamburguesa",
      "name": "Masa de Hamburguesa",
      "price": 710,
      "category": "carnicos",
      "unit": "KG",
      "description": "Masa condimentada lista para formar hamburguesas."
    },
    {
      "id": "carn-masa-chorizo",
      "name": "Masa Chorizo",
      "price": 1000,
      "category": "carnicos",
      "unit": "KG",
      "description": "Masa de chorizo condimentada lista para embutir."
    },
    {
      "id": "carn-masa-jamon",
      "name": "Masa Jamón",
      "price": 1200,
      "category": "carnicos",
      "unit": "KG",
      "description": "Masa para la elaboración de jamón."
    },
    {
      "id": "carn-higado",
      "name": "Hígado",
      "price": 800,
      "category": "carnicos",
      "unit": "KG",
      "description": "Hígado de res fresco, rico en hierro."
    },
    {
      "id": "carn-mortadella",
      "name": "Mortadella",
      "price": 1200,
      "category": "carnicos",
      "unit": "KG",
      "description": "Embutido tipo mortadella, precio por kilogramo."
    },
    {
      "id": "carn-chorizo",
      "name": "Chorizo",
      "price": 1450,
      "category": "carnicos",
      "unit": "KG",
      "description": "Chorizo elaborado en la empresa."
    },
    {
      "id": "carn-corazon",
      "name": "Corazón",
      "price": 800,
      "category": "carnicos",
      "unit": "KG",
      "description": "Corazón de res fresco."
    },
    {
      "id": "carn-lengua",
      "name": "Lengua",
      "price": 800,
      "category": "carnicos",
      "unit": "KG",
      "description": "Lengua de res lista para cocinar."
    },
    {
      "id": "carn-jabon",
      "name": "Jabón de Lavar",
      "price": 100,
      "category": "carnicos",
      "unit": "U",
      "description": "Jabón de lavar producido por la empresa."
    },
    {
      "id": "carn-bofe",
      "name": "Bofe",
      "price": 25,
      "category": "carnicos",
      "unit": "KG",
      "description": "Bofe (pulmón) de res fresco."
    },
    {
      "id": "carn-pitrafa",
      "name": "Pitrafa",
      "price": 25,
      "category": "carnicos",
      "unit": "KG",
      "description": "Pitrafa de res fresca."
    },
    {
      "id": "carn-rinon",
      "name": "Riñón",
      "price": 50,
      "category": "carnicos",
      "unit": "KG",
      "description": "Riñón de res fresco."
    },
    {
      "id": "carn-rabo",
      "name": "Rabo Troceado",
      "price": 250,
      "category": "carnicos",
      "unit": "KG",
      "description": "Rabo de res troceado, ideal para sopas y guisos."
    },
    {
      "id": "carn-jamonada",
      "name": "Jamonada",
      "price": 1300,
      "category": "carnicos",
      "unit": "KG",
      "description": "Jamonada elaborada en la empresa."
    },
    {
      "id": "carn-panza",
      "name": "Panza",
      "price": 150,
      "category": "carnicos",
      "unit": "U",
      "description": "Panza de res, precio por unidad."
    },
    {
      "id": "carn-morcilla",
      "name": "Morcilla",
      "price": 950,
      "category": "carnicos",
      "unit": "KG",
      "description": "Morcilla elaborada en la empresa."
    },
    {
      "id": "carn-sangre",
      "name": "Sangre",
      "price": 50,
      "category": "carnicos",
      "unit": "LIT",
      "description": "Sangre de res, precio por litro."
    },
    {
      "id": "carn-sebo",
      "name": "Sebo",
      "price": 30,
      "category": "carnicos",
      "unit": "KG",
      "description": "Sebo de res."
    },
    {
      "id": "carn-cueros",
      "name": "Cueros",
      "price": 2000,
      "category": "carnicos",
      "unit": "U",
      "description": "Cueros de res, precio por unidad."
    },
    {
      "id": "carn-picadillo-especial",
      "name": "Picadillo Especial",
      "price": 1500,
      "category": "carnicos",
      "unit": "KG",
      "description": "Picadillo especial elaborado en la empresa."
    },
    {
      "id": "carn-salchichas",
      "name": "Salchichas",
      "price": 2500,
      "category": "carnicos",
      "unit": "KG",
      "description": "Salchichas elaboradas en la empresa."
    },
    {
      "id": "mpa-cortes-1",
      "name": "Cortes varios de Res Primera",
      "price": 2250,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Selección de cortes de res de primera calidad."
    },
    {
      "id": "mpa-picadillo-1",
      "name": "Picadillo de Res Primera",
      "price": 1500,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Picadillo de res de primera calidad."
    },
    {
      "id": "mpa-cortes-2",
      "name": "Cortes varios de Res Segunda",
      "price": 1830,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Cortes de res de segunda calidad."
    },
    {
      "id": "mpa-picadillo-2",
      "name": "Picadillo de Res Segunda",
      "price": 710,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Picadillo de res de segunda calidad."
    },
    {
      "id": "mpa-higado",
      "name": "Hígado de Res",
      "price": 800,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Hígado de res."
    },
    {
      "id": "mpa-rabo",
      "name": "Rabo Troceado Res",
      "price": 600,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Rabo de res troceado."
    },
    {
      "id": "mpa-lengua",
      "name": "Lengua Res",
      "price": 800,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Lengua de res."
    },
    {
      "id": "mpa-corazon",
      "name": "Corazón Res",
      "price": 800,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Corazón de res."
    },
    {
      "id": "mpa-pollo",
      "name": "Pollo",
      "price": 1800,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Pollo."
    },
    {
      "id": "mpa-conejo",
      "name": "Conejo Canal Calidad Única",
      "price": 2000,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Conejo canal calidad única."
    },
    {
      "id": "mpa-ovino",
      "name": "Ovino Canal Calidad Única",
      "price": 2500,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Ovino canal calidad única."
    },
    {
      "id": "mpa-banda",
      "name": "Carne de Res en Banda",
      "price": 2000,
      "category": "carnicos-mpa",
      "unit": "KG",
      "description": "Carne de res en banda."
    },
    {
      "id": "lact-yogurt",
      "name": "Yogurt Natural",
      "price": 350,
      "category": "lacteos-dulces",
      "unit": "LIT",
      "description": "Yogurt natural de la mini industria láctea."
    },
    {
      "id": "lact-vinagre",
      "name": "Vinagre",
      "price": 300,
      "category": "lacteos-dulces",
      "unit": "LIT",
      "description": "Vinagre producido en la empresa."
    },
    {
      "id": "lact-queso",
      "name": "Queso",
      "price": 390,
      "category": "lacteos-dulces",
      "unit": "LIB",
      "description": "Queso de la mini industria láctea."
    },
    {
      "id": "lact-mpa-yogurt",
      "name": "Yogurt Natural (M.P.A.)",
      "price": 420,
      "category": "lacteos-mpa",
      "unit": "LIT",
      "description": "Yogurt natural con materia prima adquirida o de sobrecumplimiento."
    },
    {
      "id": "lact-mpa-queso",
      "name": "Queso (M.P.A.)",
      "price": 400,
      "category": "lacteos-mpa",
      "unit": "LIB",
      "description": "Queso con materia prima adquirida o de sobrecumplimiento."
    },
    {
      "id": "agro-boniato",
      "name": "Boniato",
      "price": 180,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Boniato."
    },
    {
      "id": "agro-yuca",
      "name": "Yuca pelada congelada",
      "price": 200,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Yuca pelada y congelada."
    },
    {
      "id": "agro-calabaza",
      "name": "Calabaza beneficiada",
      "price": 160,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Calabaza beneficiada."
    },
    {
      "id": "agro-platano-manzano",
      "name": "Plátano fruta manzano",
      "price": 175,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Plátano fruta manzano desmanado y beneficiado."
    },
    {
      "id": "agro-platano-fruta",
      "name": "Plátano fruta",
      "price": 185,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Plátano fruta desmanado y beneficiado."
    },
    {
      "id": "agro-platano-burro",
      "name": "Plátano burro",
      "price": 145,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Plátano burro desmanado y beneficiado."
    },
    {
      "id": "agro-platano-vianda",
      "name": "Plátano vianda",
      "price": 200,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Plátano vianda desmanado y beneficiado."
    },
    {
      "id": "agro-malanga-colocasia",
      "name": "Malanga colocasia",
      "price": 175,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Malanga colocasia beneficiada."
    },
    {
      "id": "agro-malanga-xantosoma",
      "name": "Malanga xantosoma",
      "price": 185,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Malanga xantosoma beneficiada."
    },
    {
      "id": "agro-frijol-negro",
      "name": "Frijol negro",
      "price": 1050,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Frijol negro."
    },
    {
      "id": "agro-frijol-colorado",
      "name": "Frijol colorado",
      "price": 1150,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Frijol colorado."
    },
    {
      "id": "agro-frijol-blanco",
      "name": "Frijol blanco",
      "price": 1200,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Frijol blanco."
    },
    {
      "id": "agro-frutabomba",
      "name": "Fruta bomba madura",
      "price": 145,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Fruta bomba beneficiada madura."
    },
    {
      "id": "agro-guayaba",
      "name": "Guayaba beneficiada",
      "price": 155,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Guayaba beneficiada."
    },
    {
      "id": "agro-limon-1",
      "name": "Limón Primera",
      "price": 950,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Limón de primera calidad."
    },
    {
      "id": "agro-limon-2",
      "name": "Limón Segunda",
      "price": 900,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Limón de segunda calidad."
    },
    {
      "id": "agro-mango-1",
      "name": "Mango Primera",
      "price": 140,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Mango de primera calidad."
    },
    {
      "id": "agro-mango-2",
      "name": "Mango Segunda",
      "price": 120,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Mango de segunda calidad."
    },
    {
      "id": "agro-melon-1",
      "name": "Melón Primera",
      "price": 165,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Melón de primera calidad."
    },
    {
      "id": "agro-melon-2",
      "name": "Melón Segunda",
      "price": 150,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Melón de segunda calidad."
    },
    {
      "id": "agro-pina-1",
      "name": "Piña Primera",
      "price": 170,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Piña de primera calidad."
    },
    {
      "id": "agro-pina-2",
      "name": "Piña Segunda",
      "price": 155,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Piña de segunda calidad."
    },
    {
      "id": "agro-toronja-1",
      "name": "Toronja Primera",
      "price": 200,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Toronja de primera calidad."
    },
    {
      "id": "agro-toronja-2",
      "name": "Toronja Segunda",
      "price": 190,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Toronja de segunda calidad."
    },
    {
      "id": "agro-nispero-1",
      "name": "Níspero Primera",
      "price": 230,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Níspero de primera calidad."
    },
    {
      "id": "agro-nispero-2",
      "name": "Níspero Segunda",
      "price": 215,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Níspero de segunda calidad."
    },
    {
      "id": "agro-carbon-1",
      "name": "Carbón Marabú Primera",
      "price": 130,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Carbón Marabú clasificado calidad Primera."
    },
    {
      "id": "agro-carbon-2",
      "name": "Carbón Marabú Segunda",
      "price": 86,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Carbón Marabú clasificado calidad Segunda."
    },
    {
      "id": "agro-carbon-mezcla",
      "name": "Carbón mezcla Marabú",
      "price": 117,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Carbón mezcla clasificado de Marabú al 70% Primera + 30% Segunda."
    },
    {
      "id": "agro-carbon-dif",
      "name": "Carbón precio diferenciado",
      "price": 1600,
      "category": "agropecuarios",
      "unit": "Sac",
      "description": "Carbón con precio diferenciado."
    },
    {
      "id": "agro-arroz",
      "name": "Arroz de Consumo",
      "price": 760.87,
      "category": "agropecuarios",
      "unit": "KG",
      "description": "Arroz de consumo nacional."
    },
    {
      "id": "serv-transporte",
      "name": "Transportación, Carga y Pasajeros",
      "type": "service",
      "category": "servicios",
      "description": "Servicio de transportación de carga y de pasajeros.",
      "contactText": "Para solicitar este servicio y coordinar el horario, llame o escriba a los números de contacto de la empresa. El horario se confirma de antemano."
    },
    {
      "id": "serv-pintura",
      "name": "Pintura y Carpintería",
      "type": "service",
      "category": "servicios",
      "description": "Servicios de pintura y carpintería.",
      "contactText": "Para solicitar este servicio y coordinar el horario, llame o escriba a los números de contacto de la empresa. El horario se confirma de antemano."
    },
    {
      "id": "serv-asesoria",
      "name": "Asesoría Técnica (Contabilidad)",
      "type": "service",
      "category": "servicios",
      "description": "Asesoría técnica en contabilidad.",
      "contactText": "Para solicitar este servicio y coordinar el horario, llame o escriba a los números de contacto de la empresa. El horario se confirma de antemano."
    },
    {
      "id": "serv-agricola",
      "name": "Servicio Agrícola",
      "type": "service",
      "category": "servicios",
      "description": "Servicios agrícolas.",
      "contactText": "Para solicitar este servicio y coordinar el horario, llame o escriba a los números de contacto de la empresa. El horario se confirma de antemano."
    },
    {
      "id": "agro-carbon-vegetal",
      "name": "Carbón vegetal",
      "price": 1600,
      "category": "agropecuarios",
      "unit": "Sac",
      "type": "request",
      "description": "Carbón vegetal. Precio de referencia; la venta se gestiona como solicitud por acuerdo.",
      "requestText": "Este producto se solicita por acuerdo. Indique cantidad y detalles; coordinamos disponibilidad y entrega."
    }
  ],
  "serviceContact": {
    "fijos": [
      "43569143",
      "43569137"
    ],
    "moviles": [
      "+53 52098083",
      "+53 52117036"
    ],
    "note": "Importante: para más información de los servicios llame o escriba a los números de contacto. El horario de cada servicio se coordina de antemano."
  },
  "whatsapp": "5363515950"
};
