import type { Post, PostSummary } from "./types";

/**
 * Fallback articles shown when Sanity is not configured (no NEXT_PUBLIC_SANITY_PROJECT_ID).
 * Body is Portable Text — the same structure Sanity returns, so the existing PortableBody
 * renderer handles it without any changes.
 */

const AUTHOR = {
  name: "HH FABTECH",
  slug: "hhfabtech",
  role: "Engineering Team",
  bio: "The engineering and product team at HH FABTECH, manufacturers of petroleum, chemical, stainless steel and water tankers in Ahmedabad, Gujarat.",
  image: null,
  sameAs: ["https://hhfabtech.com"],
} as const;

const CATEGORY = {
  title: "Petroleum / Diesel Tankers",
  slug: "petroleum-diesel-tankers",
} as const;

/** Build a minimal Portable Text paragraph block. */
function p(text: string, key: string) {
  return {
    _type: "block" as const,
    _key: key,
    style: "normal" as const,
    markDefs: [],
    children: [{ _type: "span" as const, _key: `${key}s`, text, marks: [] }],
  };
}

function h2(text: string, key: string) {
  return { ...p(text, key), style: "h2" as const };
}

function h3(text: string, key: string) {
  return { ...p(text, key), style: "h3" as const };
}

function li(text: string, key: string) {
  return {
    _type: "block" as const,
    _key: key,
    style: "normal" as const,
    listItem: "bullet" as const,
    level: 1,
    markDefs: [],
    children: [{ _type: "span" as const, _key: `${key}s`, text, marks: [] }],
  };
}

const ARTICLE_1_BODY: Post["body"] = [
  p("Choosing a petroleum tanker is not simply about deciding how many kilolitres it should carry. The right tanker configuration depends on the required capacity, truck chassis, payload, axle-load distribution, product characteristics and operating requirements.", "b1"),
  p("Understanding these factors helps buyers make better decisions, avoid incorrect capacity assumptions and select a tanker suited to their actual transportation needs.", "b2"),

  h2("1. What does KL mean in petroleum tanker capacity?", "h1"),
  p("The term KL, or kilolitre (kL), is a unit used to express liquid volume. 1 kilolitre = 1,000 litres.", "b3"),
  p("Common tanker capacities include 5 kL (5,000 litres), 12 kL (12,000 litres), 18 kL (18,000 litres), 20 kL (20,000 litres), 24 kL (24,000 litres) and 28 kL (28,000 litres).", "b4"),
  p("However, the advertised capacity of a tanker should not automatically be treated as the quantity that can be loaded in every operating situation. It is important to understand three different concepts:", "b5"),
  li("Geometric capacity: The internal volume calculated from the tank's dimensions and shape.", "b6"),
  li("Nominal capacity: The capacity used to identify or specify the tanker.", "b7"),
  li("Permitted operating load: The quantity that can actually be carried while complying with applicable vehicle, product and operating requirements.", "b8"),
  p("These values may differ. The final loading quantity must be established using the approved tanker design, product requirements and vehicle limitations.", "b9"),

  h2("2. How is petroleum tanker volume calculated?", "h2"),
  p("A tank's capacity is primarily determined by its internal dimensions and geometry.", "b10"),
  p("Common tanker body configurations include circular cross-sections used in cylindrical tank designs, elliptical or oval sections that help achieve a suitable overall vehicle height and width, and special shaped sections formed around particular vehicle or operational requirements.", "b11"),
  p("For a simplified cylindrical tank, the theoretical volume is: Volume = π × radius² × length. For an elliptical cross-section: Volume = π × semi-major axis × semi-minor axis × length.", "b12"),
  p("These formulas provide an initial geometric estimate. Real tanker designs may include curved ends, dished sections, internal partitions, fittings and other features that affect the final internal volume. Accurate capacity calculations should be based on the actual internal geometry and approved design drawings.", "b13"),

  h2("3. What are compartments in a petroleum tanker?", "h3"),
  p("A compartment is an individual section inside a tanker, separated from other sections by an internal partition. Instead of one large internal tank, a tanker can be designed with multiple compartments.", "b14"),
  p("For example, an 18 kL tanker might be configured with three compartments of approximately 6 kL each, subject to the actual design and capacity requirements.", "b15"),
  p("Compartmentation can offer several operational advantages:", "b16"),

  h3("Separate product handling", "h3a"),
  p("Multiple compartments can allow different products or batches to be carried separately, provided the tanker and its equipment are suitable for those products.", "b17"),

  h3("Flexible delivery operations", "h3b"),
  p("A transporter supplying multiple customers may benefit from separate compartments containing different delivery quantities.", "b18"),

  h3("Load-management considerations", "h3c"),
  p("Compartment arrangement can form part of the vehicle's weight-distribution strategy. The actual loading sequence and distribution must still be evaluated for the specific vehicle.", "b19"),

  h3("Liquid movement considerations", "h3d"),
  p("Internal partitions and properly designed baffles can help manage liquid movement during vehicle operation. Their effectiveness depends on their design and arrangement.", "b20"),

  p("It is important to remember that compartmentation does not automatically make a tanker safe or suitable for every product. The complete tank design must be evaluated for its intended application.", "b21"),

  h2("4. How is compartment configuration selected?", "h4"),
  p("There is no single compartment configuration that is ideal for every petroleum tanker. The selection depends on several factors:", "b22"),
  li("Total required tanker capacity.", "b23"),
  li("Number and quantity of deliveries.", "b24"),
  li("Whether different products need to be carried separately.", "b25"),
  li("Truck chassis dimensions and permitted weight limits.", "b26"),
  li("Internal tank geometry and loading and unloading arrangements.", "b27"),
  li("Applicable technical and regulatory requirements.", "b28"),
  p("The correct configuration should be developed around the customer's actual operating requirements rather than choosing a compartment count simply because it is commonly used elsewhere.", "b29"),

  h2("5. Understanding tanker capacity, payload and GVW", "h5"),
  p("One of the most important considerations when selecting a petroleum tanker is the difference between liquid volume and vehicle weight.", "b30"),
  p("GVW (Gross Vehicle Weight) is the total weight of the loaded vehicle. The loaded vehicle weight is essentially the unladen vehicle weight plus the tanker body and equipment, plus the liquid cargo and any other carried loads.", "b31"),
  p("The permitted gross vehicle weight and axle weights depend on the applicable vehicle specifications and regulations. This means a truck's advertised GVW alone is not enough to determine the maximum tanker capacity.", "b32"),
  p("The following factors must also be considered:", "b33"),
  li("Chassis and vehicle manufacturer's specifications.", "b34"),
  li("Unladen vehicle weight and tanker body equipment weight.", "b35"),
  li("Permitted front and rear axle loads.", "b36"),
  li("Tyre and suspension ratings.", "b37"),
  li("Liquid cargo weight and its distribution.", "b38"),
  p("The Motor Vehicles Act and Central Motor Vehicles Rules provide the framework for vehicle weight and axle-load requirements. The relevant limits must be checked for the exact vehicle and configuration.", "b39"),

  h2("6. Why litres and kilograms are not the same", "h6"),
  p("A common misunderstanding is that a tanker carrying 20,000 litres of liquid must always carry the same weight. This is incorrect.", "b40"),
  p("Litres and kilolitres measure volume, while kilograms and tonnes measure mass. The relationship between them depends on the liquid's density: Mass = Volume × Density.", "b41"),
  p("Different petroleum products have different densities. Density can also vary with temperature. Consequently, the same tanker volume can result in different cargo weights depending on the product and operating conditions.", "b42"),
  p("This is why selecting a tanker based only on its advertised kilolitre capacity can lead to an unsuitable vehicle configuration. The expected product density and applicable loading conditions should be considered during the design and vehicle-selection process.", "b43"),

  h2("7. What should buyers check before selecting a petroleum tanker?", "h7"),
  p("Before finalising a tanker order, buyers should consider the following:", "b44"),
  li("Truck and chassis: exact make, model, permitted GVW, axle ratings and available chassis space.", "b45"),
  li("Tanker capacity: nominal capacity required, actual internal geometric capacity and suitability for the intended product.", "b46"),
  li("Compartments: number required, quantity per compartment, separate products or multiple delivery locations.", "b47"),
  li("Operational requirements: loading and unloading equipment, delivery requirements and any customer interfaces.", "b48"),
  li("Compliance and documentation: applicable approvals, available design documents and permitted weight conditions.", "b49"),
  p("Buyers should request the relevant drawings, specifications and supporting documentation before approving the final configuration.", "b50"),

  h2("8. Common mistakes when selecting a tanker", "h8"),
  p("A few common misconceptions can create problems during tanker selection:", "b51"),
  li("Assuming nominal capacity equals permitted loading quantity — actual loading depends on product and vehicle limitations.", "b52"),
  li("Assuming a higher-capacity tank is always better — the truck must be suitable for the resulting loaded weight.", "b53"),
  li("Choosing compartments without considering operations — compartment count should reflect delivery requirements.", "b54"),
  li("Ignoring product density — two products occupying the same volume can have different weights.", "b55"),
  li("Ignoring axle-load distribution — compliance with overall GVW does not establish that every axle is within its permitted limit.", "b56"),

  h2("Conclusion", "h9"),
  p("Selecting the right petroleum tanker requires more than choosing a capacity in kilolitres. The tanker geometry, compartment arrangement, product density, truck chassis, payload and permitted axle loads must all be considered together.", "b57"),
  p("A properly planned configuration can help transporters improve operational suitability, manage deliveries efficiently and select equipment that meets their actual requirements.", "b58"),
  p("At HH FABTECH, we manufacture petroleum and diesel tankers with configurations developed around customer requirements, vehicle specifications and the intended application. Whether you are planning a 12 kL, 18 kL, 20 kL, 24 kL or larger tanker, the starting point should always be a clear understanding of your operating needs and the vehicle on which the tanker will be built.", "b59"),
];

const summary1: PostSummary = {
  id: "fallback-petroleum-tanker-capacity",
  slug: "petroleum-tanker-capacity-compartments-configuration",
  title: "Understanding Petroleum Tanker Capacity, Compartments and Configuration",
  excerpt:
    "Understand petroleum tanker capacity, compartments, configuration, GVW and payload considerations before selecting the right tanker for your transportation business.",
  publishedAt: "2026-12-01T09:00:00+05:30",
  updatedAt: null,
  editedAt: "2026-12-01T09:00:00+05:30",
  image: {
    url: "/images/products/petroleum.webp",
    alt: "Petroleum tanker manufactured by HH FABTECH",
    width: 1264,
    height: 843,
    lqip: null,
    hotspot: null,
  },
  author: AUTHOR,
  categories: [CATEGORY],
  readingMinutes: 9,
  noindex: false,
};

const post1: Post = {
  ...summary1,
  body: ARTICLE_1_BODY,
  faq: [
    {
      question: "What is KL in petroleum tanker capacity?",
      answer:
        "KL stands for kilolitre. One kilolitre equals 1,000 litres. Tanker capacity is specified in kilolitres, so an 18 kL tanker holds 18,000 litres of liquid. The actual loading quantity may be less depending on the product, vehicle and regulatory requirements.",
    },
    {
      question: "How many compartments does a petroleum tanker need?",
      answer:
        "There is no fixed answer. The number of compartments depends on the total tanker capacity, delivery requirements, whether different products are carried separately, the truck chassis specifications and applicable design and regulatory requirements. The correct configuration should be planned around the actual operation.",
    },
    {
      question: "What is the maximum capacity of a petroleum tanker in India?",
      answer:
        "The maximum tanker capacity depends on the truck chassis, permitted GVW, axle load limits and the weight of the tanker body itself. Common configurations in India range from 12 kL to 28 kL or more. The actual permissible loading must be calculated for the specific truck and tanker combination, considering the Motor Vehicles Act and Central Motor Vehicles Rules.",
    },
    {
      question: "Why is product density important when selecting a tanker?",
      answer:
        "Because volume and weight are different. The same 20,000 litres of diesel weighs more than 20,000 litres of petrol due to the different densities of the products. If the product's density results in a cargo weight that exceeds the vehicle's permitted payload, the tanker cannot be fully loaded even if the volume appears adequate.",
    },
  ],
  tags: [
    "petroleum tanker capacity",
    "petroleum tanker compartments",
    "diesel tanker capacity",
    "tanker configuration",
    "tanker GVW",
    "petroleum tanker manufacturer in India",
  ],
  relatedProducts: ["petroleum-tanker"],
  wordCount: 1420,
  seo: {
    metaTitle: "Petroleum Tanker Capacity, Compartments & Configuration Guide",
    metaDescription:
      "Understand petroleum tanker capacity, compartments, configuration, GVW and payload considerations before selecting the right tanker for your transportation business.",
    canonical: null,
  },
  related: [],
};

export const FALLBACK_POSTS: Post[] = [post1];

export const FALLBACK_POST_SUMMARIES: PostSummary[] = [summary1];
