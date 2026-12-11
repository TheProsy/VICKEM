export const site = {
  name: "VICKEM Farms",
  legalName: "VICKEM Farms Ltd",
  rcNumber: "RC 1445968",
  legalStatus: "Registered Limited Liability Company",
  tagline: "Fresh eggs and quality poultry from Elaite, Ajaokuta LGA, Kogi State.",
  description:
    "VICKEM Farms Ltd — a registered limited liability company (RC 1445968) — supplies fresh table eggs and live poultry (layers, broilers and noilers) from its farm on Golden Quarry Road, Elaite, Ajaokuta LGA, Kogi State, Nigeria.",
  address: {
    street: "Golden Quarry Road, Elaite",
    city: "Ajaokuta LGA",
    state: "Kogi State",
    country: "Nigeria",
  },
  phone: "08034082626",
  whatsapp: "2347067477972",
  whatsappDisplay: "07067477972",
  email: "vickemcom@gmail.com",
  visitNote:
    "Farm visits are by arrangement. Please call or message ahead so someone is available to attend to you.",
  mapQuery: "Golden Quarry Road, Elaite, Ajaokuta LGA, Kogi State, Nigeria",
  nav: [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    { href: "/our-farm", label: "Our Farm" },
    { href: "/about", label: "About" },
    { href: "/gallery", label: "Gallery" },
    { href: "/contact", label: "Contact" },
  ],
  products: [
    {
      id: "eggs",
      name: "Fresh Eggs",
      summary:
        "Table eggs collected daily, graded and packed in trays or crates. Ask about current availability and collection.",
      detail: "Sold by tray or crate",
      image: "/images/eggs-tray.jpg",
      alt: "Tray of fresh poultry eggs ready for sale",
    },
    {
      id: "birds",
      name: "Live Birds",
      summary:
        "Layers, broilers and noilers raised on the farm. Confirm the batch, size and current asking price before ordering.",
      detail: "Layers · Broilers · Noilers",
      image: "/images/flock.jpg",
      alt: "Healthy chickens on a poultry farm",
    },
  ],
  gallery: [
    {
      src: "/images/hero-hen.jpg",
      alt: "Close-up portrait of a brown hen",
      caption: "A closer look at one of our hens.",
      group: "Poultry",
    },
    {
      src: "/images/flock.jpg",
      alt: "Chickens moving around a poultry pen",
      caption: "The flock during a routine check.",
      group: "Farm",
    },
    {
      src: "/images/house.jpg",
      alt: "Hens inside a poultry house",
      caption: "Inside one of the poultry houses.",
      group: "Farm",
    },
    {
      src: "/images/eggs-tray.jpg",
      alt: "A full tray of fresh eggs",
      caption: "Eggs graded and packed for collection.",
      group: "Eggs",
    },
    {
      src: "/images/eggs-close.jpg",
      alt: "Close-up of eggs in a tray",
      caption: "Fresh eggs, ready for market.",
      group: "Eggs",
    },
    {
      src: "/images/eggs-basket.jpg",
      alt: "Wicker basket filled with fresh farm eggs",
      caption: "Morning collection from the layer house.",
      group: "Eggs",
    },
    {
      src: "/images/feeding.jpg",
      alt: "A farm attendant feeding chickens",
      caption: "Daily feeding and care.",
      group: "Daily Activities",
    },
    {
      src: "/images/feeding-grain.jpg",
      alt: "Chickens feeding on grain",
      caption: "Routine feeding on the farm.",
      group: "Daily Activities",
    },
    {
      src: "/images/hen-close.jpg",
      alt: "Close-up of a chicken on the farm",
      caption: "Noilers and layers share the same careful attention.",
      group: "Poultry",
    },
    {
      src: "/images/eggs-top.jpg",
      alt: "Eggs arranged on a tray seen from above",
      caption: "Grading sorts eggs before packing.",
      group: "Eggs",
    },
  ],
  faqs: [
    {
      question: "What does VICKEM Farms Ltd sell?",
      answer:
        "VICKEM Farms Ltd sells fresh table eggs and live poultry — layers, broilers and noilers. Availability changes with production, so please confirm before making plans to collect.",
    },
    {
      question: "How do I place an order?",
      answer:
        "Send an enquiry using the contact form, call the farm, or message us on WhatsApp. A submission is a request, not a confirmed order — we will confirm availability, price and timing with you first.",
    },
    {
      question: "Can I see today's prices?",
      answer:
        "Where prices are shown on the site, they are indicative and may change. Final price and availability are always confirmed by farm staff before a sale is recorded.",
    },
    {
      question: "Do you offer delivery?",
      answer:
        "Collection and delivery arrangements depend on the quantity and destination. Tell us what you need in your enquiry and we will confirm what is possible.",
    },
    {
      question: "Which payment methods do you accept?",
      answer:
        "Cash, bank transfer and POS are accepted. A bank transfer is only treated as received once it has been confirmed by farm staff.",
    },
    {
      question: "Where is the farm located?",
      answer:
        "VICKEM Farms Ltd is on Golden Quarry Road, Elaite, Ajaokuta LGA, Kogi State, Nigeria. The business is a registered limited liability company (RC 1445968). Please call or message ahead before visiting so someone can attend to you.",
    },
  ],
} as const

export function whatsappHref(message = "Hello VICKEM Farms Ltd, I would like to enquire about your products.") {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`
}

export function telHref() {
  return `tel:+234${site.phone.replace(/\D/g, "").replace(/^0/, "")}`
}

export function mapsHref() {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`
}
