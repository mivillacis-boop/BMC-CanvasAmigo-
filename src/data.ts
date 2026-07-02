import { CanvasBlock } from "./types";

export const INITIAL_BLOCKS: CanvasBlock[] = [
  {
    id: "segmentos",
    name: "1. Segmentos de Clientes",
    iconName: "Users",
    description: "¿Para quién estás creando valor? ¿Quiénes son tus clientes más importantes?",
    placeholder: "Ej: Estudiantes universitarios de 18-25 años que buscan almuerzos saludables y rápidos...",
    questions: [
      "¿Quiénes son tus usuarios o compradores finales?",
      "¿Qué características demográficas, geográficas o de comportamiento tienen?",
      "¿Es un mercado masivo, un nicho muy específico o una plataforma multifacética?"
    ],
    items: [],
    order: 1
  },
  {
    id: "propuestas",
    name: "2. Propuestas de Valor",
    iconName: "Gift",
    description: "¿Qué valor entregamos al cliente? ¿Qué problema o necesidad ayudamos a resolver?",
    placeholder: "Ej: Almuerzos equilibrados preparados al instante y entregados en el campus en menos de 10 min...",
    questions: [
      "¿Qué necesidad específica estás satisfaciendo en tus clientes?",
      "¿Por qué te van a elegir a ti en lugar de a tu competencia?",
      "¿Qué combinación única de precio, velocidad, diseño o novedad ofreces?"
    ],
    items: [],
    order: 2
  },
  {
    id: "canales",
    name: "3. Canales",
    iconName: "Truck",
    description: "¿Cómo se entera el cliente, compra y recibe nuestra propuesta de valor?",
    placeholder: "Ej: Cuenta de Instagram para visibilidad, app móvil propia para pedidos y repartidores en bici...",
    questions: [
      "¿A través de qué medios prefieren tus clientes ser contactados?",
      "¿Cómo es el proceso desde que te conocen hasta que te pagan y reciben el producto?",
      "¿Qué canales son los más rentables o directos?"
    ],
    items: [],
    order: 4
  },
  {
    id: "relaciones",
    name: "4. Relaciones con Clientes",
    iconName: "Heart",
    description: "¿Qué tipo de relación espera establecer y mantener cada segmento de clientes?",
    placeholder: "Ej: Trato automatizado pero ultra amigable vía WhatsApp y encuestas interactivas...",
    questions: [
      "¿La relación es de asistencia personal, autoservicio, automatizada o basada en cocreación?",
      "¿Cómo logras fidelizar y retener a tus clientes?",
      "¿Cómo se integra este tipo de trato en el coste general de tu negocio?"
    ],
    items: [],
    order: 3
  },
  {
    id: "ingresos",
    name: "5. Fuentes de Ingresos",
    iconName: "DollarSign",
    description: "¿Por qué valor están dispuestos a pagar tus clientes? ¿Cómo pagan?",
    placeholder: "Ej: Venta individual por menú ($5-$7 USD) y plan de suscripción semanal de 5 almuerzos...",
    questions: [
      "¿Cuáles son tus líneas de ingreso (venta directa, suscripción, alquiler, comisiones, publicidad)?",
      "¿Qué métodos de pago ofreces y cuáles prefieren ellos?",
      "¿Qué porcentaje del total representa cada fuente de ingresos?"
    ],
    items: [],
    order: 5
  },
  {
    id: "recursos",
    name: "6. Recursos Clave",
    iconName: "Briefcase",
    description: "¿Qué activos indispensables se requieren para que el modelo funcione?",
    placeholder: "Ej: Cocina semi-industrial, chef profesional, ingrediente secreto de temporada y plataforma web...",
    questions: [
      "¿Qué recursos físicos (maquinaria, local), intelectuales (patentes, marca), humanos o financieros necesitas?",
      "¿Cuáles son absolutamente vitales para entregar tu propuesta de valor?"
    ],
    items: [],
    order: 7
  },
  {
    id: "actividades",
    name: "7. Actividades Clave",
    iconName: "Zap",
    description: "¿Qué acciones críticas y diarias debe realizar la empresa?",
    placeholder: "Ej: Control de frescura de ingredientes, cocina exprés y marketing viral en redes...",
    questions: [
      "¿Qué actividades requiere tu producción, resolución de problemas o mantenimiento de plataformas?",
      "¿Qué tareas son vitales para sostener la relación con los clientes y los canales?"
    ],
    items: [],
    order: 6
  },
  {
    id: "socios",
    name: "8. Asociaciones Clave",
    iconName: "Handshake",
    description: "¿Quiénes son tus socios clave, alianzas o proveedores estratégicos?",
    placeholder: "Ej: Proveedores de vegetales orgánicos locales, federación de estudiantes para difusión...",
    questions: [
      "¿Qué alianzas te permiten optimizar tu negocio o reducir riesgos?",
      "¿Qué recursos clave estás adquiriendo de tus socios o proveedores?",
      "¿Tienes acuerdos con distribuidores o pasarelas de pago?"
    ],
    items: [],
    order: 8
  },
  {
    id: "costes",
    name: "9. Estructura de Costes",
    iconName: "Receipt",
    description: "¿Cuáles son los costes más importantes de tu modelo de negocio?",
    placeholder: "Ej: Compra de materia prima (40%), salarios del personal (35%) y hosting de servidores web...",
    questions: [
      "¿Cuáles son tus costes fijos (alquiler, salarios) y costes variables (materia prima, comisiones)?",
      "¿Qué recursos clave y actividades clave son los más costosos de mantener?"
    ],
    items: [],
    order: 9
  }
];

export interface BusinessTemplate {
  name: string;
  description: string;
  blocks: Record<string, { text: string; color: string }[]>;
}

export const BUSINESS_TEMPLATES: Record<string, BusinessTemplate> = {
  cafe: {
    name: "☕ Cafetería Ecológica 'OrganiCafé'",
    description: "Una cafetería de especialidad con un enfoque 100% ecológico, café de comercio justo y empaques biodegradables.",
    blocks: {
      segmentos: [
        { text: "Vecinos conscientes de la salud y el medio ambiente (25-50 años).", color: "yellow" },
        { text: "Oficinistas y teletrabajadores que buscan café de especialidad.", color: "blue" },
        { text: "Estudiantes universitarios que valoran productos éticos.", color: "green" }
      ],
      propuestas: [
        { text: "Café orgánico fresco de especialidad con origen rastreable.", color: "yellow" },
        { text: "Empaques 100% biodegradables y descuento por traer tu propia taza.", color: "pink" },
        { text: "Espacio de coworking eco-friendly con WiFi de alta velocidad.", color: "purple" }
      ],
      canales: [
        { text: "Local físico acogedor decorado con plantas recicladas.", color: "yellow" },
        { text: "Pedidos express en zona de oficinas vía WhatsApp.", color: "blue" },
        { text: "Presencia activa en Instagram para dar a conocer el origen del grano.", color: "purple" }
      ],
      relaciones: [
        { text: "Atención súper personalizada por baristas apasionados.", color: "pink" },
        { text: "Club de fidelidad ecológico ('Trae tu taza, acumula puntos').", color: "yellow" },
        { text: "Charlas y talleres presenciales sobre cultivo sostenible.", color: "green" }
      ],
      ingresos: [
        { text: "Venta de bebidas preparadas, panadería artesanal y postres.", color: "yellow" },
        { text: "Venta de café orgánico en grano o molido para llevar.", color: "green" },
        { text: "Suscripción mensual de café premium en grano a domicilio.", color: "blue" }
      ],
      recursos: [
        { text: "Grano orgánico de cooperativas de comercio justo.", color: "yellow" },
        { text: "Máquina de espresso profesional y baristas capacitados.", color: "blue" },
        { text: "Local céntrico acondicionado para coworking.", color: "purple" }
      ],
      actividades: [
        { text: "Tostado óptimo del grano y control de frescura diario.", color: "yellow" },
        { text: "Servicio al cliente de primer nivel en cafetería.", color: "pink" },
        { text: "Gestión de compras con pequeños productores agrícolas.", color: "emerald" }
      ],
      socios: [
        { text: "Cooperativas caficultoras de comercio justo.", color: "yellow" },
        { text: "Proveedores locales de repostería vegana y orgánica.", color: "blue" },
        { text: "Influencers locales de estilo de vida eco-friendly.", color: "pink" }
      ],
      costes: [
        { text: "Renta del local comercial céntrico.", color: "yellow" },
        { text: "Compra de materia prima orgánica certificada.", color: "rose" },
        { text: "Salarios justos del barista y personal de limpieza.", color: "purple" }
      ]
    }
  },
  paseador: {
    name: "🐶 App de Paseos 'GuauAmigo'",
    description: "Una plataforma móvil que conecta a dueños de perros ocupados con paseadores calificados y rastreo GPS en tiempo real.",
    blocks: {
      segmentos: [
        { text: "Dueños de perros que trabajan largas jornadas (25-40 años).", color: "yellow" },
        { text: "Personas de la tercera edad con movilidad reducida.", color: "blue" },
        { text: "Paseadores amantes de animales que buscan ingresos extra.", color: "green" }
      ],
      propuestas: [
        { text: "Paseos seguros con paseadores verificados con antecedentes.", color: "yellow" },
        { text: "Rastreo GPS en tiempo real y reporte de necesidades/fotos.", color: "pink" },
        { text: "Seguro veterinario de emergencias incluido en cada paseo.", color: "purple" }
      ],
      canales: [
        { text: "Aplicación móvil en tiendas iOS y Android.", color: "yellow" },
        { text: "Alianzas y folletos en clínicas veterinarias locales.", color: "blue" },
        { text: "Publicidad segmentada en Facebook e Instagram para dueños.", color: "purple" }
      ],
      relaciones: [
        { text: "Soporte de emergencias por chat 24/7 para dueños.", color: "pink" },
        { text: "Calificaciones de 5 estrellas mutuas para asegurar respeto.", color: "yellow" },
        { text: "Comunidad de dueños con consejos de entrenamiento canino.", color: "green" }
      ],
      ingresos: [
        { text: "Comisión del 20% retenida de cada servicio de paseo.", color: "yellow" },
        { text: "Suscripción premium 'GuauGold' (prioridad, fotos ilimitadas).", color: "green" },
        { text: "Publicidad de veterinarias y tiendas de mascotas en la app.", color: "blue" }
      ],
      recursos: [
        { text: "Plataforma tecnológica, mapa GPS y algoritmos de ruta.", color: "yellow" },
        { text: "Base de datos de paseadores certificados y entrenados.", color: "blue" },
        { text: "Personal de atención a emergencias y validación.", color: "purple" }
      ],
      actividades: [
        { text: "Desarrollo de software, actualizaciones de la app y seguridad.", color: "yellow" },
        { text: "Filtro de seguridad exhaustivo y capacitación de paseadores.", color: "pink" },
        { text: "Campañas de marketing para captar dueños y paseadores.", color: "emerald" }
      ],
      socios: [
        { text: "Clínicas veterinarias y hospitales caninos 24 horas.", color: "yellow" },
        { text: "Compañías de seguros para mascotas.", color: "blue" },
        { text: "Marcas de alimentos premium de perros para patrocinios.", color: "pink" }
      ],
      costes: [
        { text: "Mantenimiento técnico y hosting en la nube.", color: "yellow" },
        { text: "Costes de marketing digital para captación de usuarios.", color: "rose" },
        { text: "Seguro de responsabilidad civil y soporte al cliente.", color: "purple" }
      ]
    }
  },
  calcetines: {
    name: "🧦 Club de Calcetines 'HappyFeet'",
    description: "Una suscripción mensual donde recibes calcetines con diseños súper coloridos y divertidos en la puerta de tu casa.",
    blocks: {
      segmentos: [
        { text: "Jóvenes profesionales que quieren destacar con su outfit.", color: "yellow" },
        { text: "Personas buscando regalos creativos, divertidos y útiles.", color: "blue" },
        { text: "Coleccionistas de moda peculiar y calcetines coloridos.", color: "green" }
      ],
      propuestas: [
        { text: "Diseños únicos y exclusivos que no se venden en tiendas.", color: "yellow" },
        { text: "Comodidad suprema con algodón orgánico peinado de alta gama.", color: "pink" },
        { text: "La emoción de la sorpresa mensual entregada en tu buzón.", color: "purple" }
      ],
      canales: [
        { text: "Sitio web de e-commerce moderno enfocado en suscripciones.", color: "yellow" },
        { text: "Campañas de marketing viral en TikTok y Reels.", color: "blue" },
        { text: "Anuncios de unboxing en colaboración con microinfluencers.", color: "purple" }
      ],
      relaciones: [
        { text: "Autoservicio sencillo para pausar, cambiar o cancelar suscripción.", color: "pink" },
        { text: "Interacción lúdica: votaciones mensuales para elegir próximos diseños.", color: "yellow" },
        { text: "Notas divertidas personalizadas y stickers en cada paquete.", color: "green" }
      ],
      ingresos: [
        { text: "Planes de suscripción mensual, trimestral y anual.", color: "yellow" },
        { text: "Venta individual de ediciones especiales descatalogadas.", color: "green" },
        { text: "Tarjetas de regalo electrónicas para suscripciones.", color: "blue" }
      ],
      recursos: [
        { text: "Diseñadores ilustradores expertos en tendencias de moda.", color: "yellow" },
        { text: "Alianza con fábrica textil de alta calidad de algodón orgánico.", color: "blue" },
        { text: "Logística y almacén de empaque optimizado.", color: "purple" }
      ],
      actividades: [
        { text: "Diseño constante de nuevos patrones y modelos llamativos.", color: "yellow" },
        { text: "Operación de envíos masivos mensuales puntuales.", color: "pink" },
        { text: "E-commerce marketing, email marketing y atención al cliente.", color: "emerald" }
      ],
      socios: [
        { text: "Fábrica textil especializada en calcetines premium.", color: "yellow" },
        { text: "Empresa de logística y correos con tarifas de envío planas.", color: "blue" },
        { text: "Ilustradores independientes invitados.", color: "pink" }
      ],
      costes: [
        { text: "Costo de producción textil y empaque personalizado.", color: "yellow" },
        { text: "Tarifas de envío postal nacional e internacional.", color: "rose" },
        { text: "Presupuesto de anuncios de adquisición de clientes.", color: "purple" }
      ]
    }
  }
};

export const POST_IT_COLORS = [
  { id: "yellow", bg: "bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-900", accent: "bg-amber-400" },
  { id: "blue", bg: "bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-900", accent: "bg-sky-400" },
  { id: "green", bg: "bg-emerald-100 hover:bg-emerald-200 border-emerald-300 text-emerald-900", accent: "bg-emerald-400" },
  { id: "pink", bg: "bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-900", accent: "bg-rose-400" },
  { id: "purple", bg: "bg-purple-100 hover:bg-purple-200 border-purple-300 text-purple-900", accent: "bg-purple-400" }
];

export const ONBOARDING_TIPS = [
  {
    title: "1. Comienza por la base",
    desc: "Te sugerimos empezar siempre por tus **Segmentos de Clientes** (quién te compra) o por tu **Propuesta de Valor** (qué ofreces). Es el corazón de tu negocio."
  },
  {
    title: "2. Sé breve y concreto",
    desc: "Usa frases cortas o palabras clave, simulando notas adhesivas reales. No escribas párrafos largos; la simplicidad te ayudará a pivotar rápido."
  },
  {
    title: "3. No busques la perfección",
    desc: "¡Es solo un borrador! No tengas miedo de equivocarte. Puedes añadir, cambiar o borrar post-its a medida que maduras tu idea."
  },
  {
    title: "4. Escucha a Bizz",
    desc: "Nuestra simpática mascota **Bizz** estará analizando lo que escribes en tiempo real para darte consejos prácticos. ¡Presta atención a su nube!"
  }
];

