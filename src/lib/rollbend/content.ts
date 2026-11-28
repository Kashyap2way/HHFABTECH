/** SEO copy, formulas and FAQs for the Roll Bend Offset Calculator page. */

export const HOW_IT_WORKS = [
  {
    title: "Roller geometry",
    text: "In a 3-roller pyramid machine the two bottom rollers are fixed and the top roller descends to press the sheet. The key variable is the vertical gap between the top-roller centre and the bottom-roller centreline.",
  },
  {
    title: "Neutral-axis radius",
    text: "The sheet bends about its neutral axis, which sits at half the thickness from the inside face. So neutral-axis radius R_n = R_inside + t/2, ensuring the formula accounts for sheet thickness.",
  },
  {
    title: "Geometric bending radius",
    text: "The effective bending-force radius from the top-roller centre to the bottom-roller contact point is R_bend = R_n + r_top + r_bottom, where r_top and r_bottom are the respective roller radii.",
  },
  {
    title: "Vertical separation",
    text: "Using the right-triangle formed by the half-span (a = PCD/2) and the vertical separation V: V = √(R_bend² − a²). This vertical separation directly determines how far the top roller needs to be from the bottom centreline.",
  },
  {
    title: "Gauge reading",
    text: "The gauge increases as the roller descends. At the highest position it reads H_ref (96 mm default). At the tangent point — roller just touching the sheet, no bending — it reads H_ref + (C_vert_max − r_top − r_bottom). Press further to bend. The required gauge is H_ref + (C_vert_max − V).",
  },
  {
    title: "Spring-back allowance",
    text: "Metals spring back after bending. For mild steel allow 2–5 mm less radius than desired; for stainless steel 5–10 mm; for aluminium 3–6 mm. Enter the reduced value as your target radius.",
  },
] as const;

export const FAQS = [
  {
    q: "What is an offset height reading in roll bending?",
    a: "The offset reading is the gauge or depth-screw position of the top (adjustable) roller. It tells you how far the top roller has moved from its reference position. By recording the gauge reading that produced a specific curve, you can reproduce the same bend on a new sheet.",
  },
  {
    q: "How does sheet thickness affect the offset calculation?",
    a: "Sheet thickness shifts the neutral axis — the layer that neither stretches nor compresses during bending. The neutral axis sits at t/2 from the inside face, so the neutral-axis radius equals your desired inside radius plus half the sheet thickness. The calculator adds this correction automatically.",
  },
  {
    q: "Why do I need to enter roller diameters?",
    a: "The roller radii are geometrically included in the bending radius. The bending force travels through the roller surfaces: the effective geometric radius from the top-roller centre to the bottom-roller contact is the neutral-axis radius plus the top-roller radius plus the bottom-roller radius. Without knowing roller sizes the offset reading cannot be computed.",
  },
  {
    q: "What is PCD in a roll bending machine?",
    a: "PCD (Pitch Circle Distance) here is the centre-to-centre distance between the two bottom rollers. It defines the half-span 'a' in the bending geometry triangle. A wider PCD means a larger gap between support points, which produces a gentler bending force for the same roller descent.",
  },
  {
    q: "What does the reference height and reference offset mean?",
    a: "The reference height (C_vert_max) is the vertical distance from the top-roller centre to the bottom-roller centreline when the top roller is at its highest mechanically available position. The reference offset (default 96 mm) is the gauge reading at that highest position. As you press the roller DOWN, the gauge reading INCREASES from 96 mm. At the point where the roller just touches the sheet (tangent point, zero bending force) the gauge reads approximately 211 mm for the default machine — that is the starting point before actual bending begins.",
  },
  {
    q: "How do I account for spring-back?",
    a: "After removing bending pressure the sheet will spring back slightly. For mild steel reduce your target radius by 2–5%; for stainless steel by 5–10%; for aluminium by 3–6%. Enter the spring-back-adjusted radius into the calculator so the offset reading already compensates.",
  },
  {
    q: "Can I use this for different machine sizes?",
    a: "Yes. All machine parameters — bottom roller diameter, top roller diameter, PCD (bottom-roller spacing), reference height and reference offset — are editable. Change them to match your machine and the calculator immediately recomputes the offset.",
  },
  {
    q: "Why does the calculator show 'not feasible'?",
    a: "Two cases: (1) the target radius is so large that the top roller would need to be above its maximum height — the machine physically cannot apply force for that gentle a curve; (2) the bottom-roller span is wider than the geometric bending radius, which is a configuration error. In case (1) you need a larger machine; in case (2) check your PCD value.",
  },
  {
    q: "Is this calculator suitable for cone rolling?",
    a: "This calculator is for cylindrical bending (constant radius). Cone rolling requires a tapered feed — the offset varies continuously along the sheet width. Use the cylindrical result as a starting reference point and adjust the taper empirically.",
  },
] as const;
