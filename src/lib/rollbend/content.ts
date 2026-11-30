/** SEO copy for the roll bend offset calculator page. */

export const HOW_TO = [
  {
    title: "Final radius, not rolled radius",
    text: "Enter the radius you want after the plate is released. The tool works out how much tighter it must be rolled to allow for springback, then sets the top roller for that tighter radius.",
  },
  {
    title: "Material sets the springback",
    text: "Springback grows with yield strength and with radius over thickness, and falls as Young's modulus rises. Stainless and high-strength plate open up far more than mild steel at the same radius.",
  },
  {
    title: "Width shifts the offset",
    text: "Wider plate needs more roller force, so the rollers and frame deflect more. The calculator adds a width correction calibrated to your machine (default 2.5 mm per extra foot, from 225 at 4 ft to 230 at 6 ft).",
  },
  {
    title: "Offset height reading",
    text: "The result is the number on your machine scale. It is 96 mm with the top roller at its highest (250 mm centre to centre) and rises as the roller goes down, up to the 55 mm centre-to-centre limit.",
  },
] as const;

export const FAQS = [
  {
    q: "What is the offset height reading?",
    a: "It is the number on the machine scale for the top roller position. At the highest position (250 mm from the top roller centre to the line through the bottom roller centres) the scale reads 96 mm. The reading rises as the roller goes down, up to the lowest position at 55 mm centre to centre.",
  },
  {
    q: "How is springback calculated?",
    a: "With the standard pure-bending relation Ri / Rf = 4x³ − 3x + 1, where x = Ri × Y ÷ (E × t). Rf is the radius after release, Ri the radius the plate is rolled to, Y yield strength, E Young's modulus and t thickness. The calculator solves it for Ri, because you know the radius you want, not the one you roll.",
  },
  {
    q: "Why does a wider sheet need a different setting?",
    a: "Once a plate is more than about eight times wider than it is thick, it bends in plane strain, and 4 ft and 6 ft plates behave the same in elastic theory. The extra offset on wider plate comes from the machine: bending force grows with width, so the top roller, bottom rollers and frame deflect more. The tool applies a width correction that you can calibrate to your own machine.",
  },
  {
    q: "How do I calibrate the width correction?",
    a: "Roll a trial plate at one width, note the reading that gives the radius you want, repeat at another width, and enter the extra reading per foot in the Machine tab. The default is 2.5 mm per foot for 6 mm mild steel. For other thicknesses and strengths it scales with yield strength × thickness².",
  },
  {
    q: "Which yield strength should I use?",
    a: "The presets use typical specified minimums. Real plate is often 10 to 25 percent stronger than the minimum, which means more springback. If your trials open up more than predicted, raise the springback tuning above 1.00 or enter the yield value from your mill certificate as Custom.",
  },
  {
    q: "Inside, neutral or outside radius?",
    a: "Pick whichever your drawing uses. The tool converts it to the neutral radius for springback and to the inside radius for the roller geometry.",
  },
  {
    q: "What does it mean when the tool says the machine cannot reach the radius?",
    a: "Either the required centre-to-centre height is below the 55 mm lowest position, or the rolled inside radius would be smaller than the top roller. Roll a larger radius, use thinner plate, or pre-bend the edges.",
  },
  {
    q: "How accurate is it?",
    a: "It is a calculated starting setting. Real plate has mill variation in thickness and yield, strain hardening that changes springback, and end flats at the plate edges. Roll a trial, measure with a template, and trim with the springback tuning and width calibration.",
  },
] as const;

export const SOURCES = [
  { label: "Kalpakjian, springback relation (Manufacturing Engineering and Technology)", note: "Ri / Rf = 4(Ri Y / E t)³ − 3(Ri Y / E t) + 1" },
  { label: "Gandhi and Raval, top roller position for three-roller bending (J. Mater. Process. Technol., 2008)", note: "plate width, plane-strain modulus E′ = E / (1 − ν²), centre distance and roller radii" },
  { label: "Hosford and Caddell, Metal Forming: Mechanics and Metallurgy", note: "wide sheet bending is plane strain" },
  { label: "de Vin et al., a process model for air bending (J. Mater. Process. Technol., 1996)", note: "springback is larger when Young's modulus falls with deformation" },
] as const;
