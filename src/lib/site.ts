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
      image: "/images/eggs-trays-close.jpg",
      alt: "Tray of fresh poultry eggs ready for sale",
    },
    {
      id: "birds",
      name: "Live Birds",
      summary:
        "Layers, broilers and noilers raised on the farm. Confirm the batch, size and current asking price before ordering.",
      detail: "Layers · Broilers · Noilers",
      image: "/images/layer-house-rows.jpg",
      alt: "Healthy chickens on a poultry farm",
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
