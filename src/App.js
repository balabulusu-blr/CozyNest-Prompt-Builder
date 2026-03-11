import React, { useState } from "react";

const STEPS = [
  { id: "project", title: "Project Brief", emoji: "📋", hint: "Tell us about the project and your client" },
  { id: "space", title: "The Space", emoji: "🏠", hint: "Describe the room you're designing" },
  { id: "design", title: "Design Direction", emoji: "🎨", hint: "Set the mood, colours and materials" },
  { id: "furniture", title: "Furniture & Light", emoji: "🪑", hint: "Key pieces and lighting feel" },
  { id: "render", title: "Render Settings", emoji: "📸", hint: "How should the final image look?" },
  { id: "assets", title: "Attach Files", emoji: "📎", hint: "Upload moodboards and floorplans" },
  { id: "review", title: "Review & Copy", emoji: "✅", hint: "Your prompt is ready!" },
];

const Chip = ({ options, value, onChange, multi = false }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    {options.map(opt => {
      const active = multi ? (value || []).includes(opt.value) : value === opt.value;
      return (
        <button key={opt.value} onClick={() => {
          if (multi) {
            const cur = value || [];
            onChange(active ? cur.filter(v => v !== opt.value) : [...cur, opt.value]);
          } else onChange(active ? "" : opt.value);
        }} style={{
          padding: "8px 16px", borderRadius: 100, border: "1.5px solid",
          borderColor: active ? "#C9A96E" : "#D9CFC4",
          background: active ? "#FDF6EC" : "#fff",
          color: active ? "#8B6914" : "#7A6E65",
          fontFamily: "inherit", fontSize: 13, cursor: "pointer",
          fontWeight: active ? 600 : 400, transition: "all .15s",
          display: "flex", alignItems: "center", gap: 6,
        }}>
          {opt.emoji && <span>{opt.emoji}</span>}{opt.label}
        </button>
      );
    })}
  </div>
);

const Field = ({ label, hint, children, optional }) => (
  <div style={{ marginBottom: 28 }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
      <label style={{ fontSize: 14, fontWeight: 600, color: "#3D3530", fontFamily: "inherit" }}>{label}</label>
      {optional && <span style={{ fontSize: 11, color: "#B0A89F", letterSpacing: 1 }}>OPTIONAL</span>}
    </div>
    {hint && <p style={{ fontSize: 12, color: "#9E9189", marginBottom: 10, marginTop: 0, lineHeight: 1.6 }}>{hint}</p>}
    {children}
  </div>
);

const Input = ({ value, onChange, placeholder, multiline }) =>
  multiline ? (
    <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: "100%", minHeight: 90, padding: "10px 14px", borderRadius: 8, border: "1.5px solid #DDD6CE",
        fontFamily: "inherit", fontSize: 13, color: "#3D3530", resize: "vertical", outline: "none",
        background: "#FDFAF7", boxSizing: "border-box", lineHeight: 1.6 }} />
  ) : (
    <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1.5px solid #DDD6CE",
        fontFamily: "inherit", fontSize: 13, color: "#3D3530", outline: "none",
        background: "#FDFAF7", boxSizing: "border-box" }} />
  );

const FileCard = ({ file, onRemove, tag, onTagChange, instruction, onInstructionChange }) => (
  <div style={{ background: "#FDFAF7", border: "1.5px solid #E8DFD5", borderRadius: 10, padding: 14, marginBottom: 10 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: "#3D3530" }}>📄 {file.name}</span>
      <button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer", color: "#C97A7A", fontSize: 16 }}>✕</button>
    </div>
    <select value={tag} onChange={e => onTagChange(e.target.value)}
      style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: "1.5px solid #DDD6CE",
        fontFamily: "inherit", fontSize: 12, color: "#5A504A", background: "#fff", marginBottom: 8 }}>
      <option value="">— What is this file? —</option>
      <option value="full_moodboard">Full Moodboard</option>
      <option value="palette_only">Palette Reference</option>
      <option value="texture_reference">Texture / Material Sample</option>
      <option value="furniture_reference">Furniture Inspiration</option>
      <option value="lighting_reference">Lighting Reference</option>
      <option value="floorplan">Floor Plan</option>
      <option value="site_photo">Site Photo</option>
      <option value="client_inspiration">Client Inspiration</option>
    </select>
    <textarea value={instruction} onChange={e => onInstructionChange(e.target.value)}
      placeholder="Give the AI a direction for this file — e.g. 'Use the warm amber tones from this board, ignore the floral wallpaper'"
      style={{ width: "100%", minHeight: 60, padding: "8px 12px", borderRadius: 6, border: "1.5px solid #DDD6CE",
        fontFamily: "inherit", fontSize: 12, color: "#3D3530", resize: "vertical", background: "#fff", boxSizing: "border-box" }} />
  </div>
);

export default function DesignPromptBuilder() {
  const [step, setStep] = useState(0);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    projectName: "", clientBrief: "", projectType: "", phase: "",
    roomType: "", length: "", width: "", ceilingHeight: "", unit: "meters",
    windows: "", doors: "", existingFinishes: "",
    style: [], moodStatement: "", dominantColor: "", secondaryColor: "", accentColor: "",
    primaryMaterial: "", textiles: "", metals: "", references: "",
    layoutIntent: "", keyPieces: "", lightingAmbient: "", lightingDecorative: "",
    outputType: "", cameraAngle: "", timeOfDay: "", colorGrade: "",
    mustInclude: "", mustExclude: "",
    assets: [],
  });

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    const newAssets = files.map(f => ({ file: f, name: f.name, tag: "", instruction: "" }));
    setForm(f => ({ ...f, assets: [...f.assets, ...newAssets] }));
  };

  const buildJSON = () => {
    const schema = {
      project: {
        name: form.projectName || "Untitled Project",
        client_brief: form.clientBrief,
        project_type: form.projectType,
        phase: form.phase,
      },
      space: {
        room_type: form.roomType,
        dimensions: { length: form.length, width: form.width, ceiling_height: form.ceilingHeight, unit: form.unit },
        architectural_features: {
          windows: form.windows,
          doors: form.doors,
          existing_finishes: form.existingFinishes,
        },
      },
      design_direction: {
        style: form.style,
        mood_statement: form.moodStatement,
        palette: {
          dominant: form.dominantColor,
          secondary: form.secondaryColor,
          accent: form.accentColor,
        },
        material_palette: {
          primary_material: form.primaryMaterial,
          textiles: form.textiles,
          metals: form.metals,
        },
        references: form.references,
      },
      furniture_and_layout: {
        layout_intent: form.layoutIntent,
        key_pieces: form.keyPieces,
        lighting: { ambient: form.lightingAmbient, decorative: form.lightingDecorative },
      },
      render_settings: {
        output_type: form.outputType,
        camera_angle: form.cameraAngle,
        time_of_day: form.timeOfDay,
        color_grade: form.colorGrade,
      },
      constraints: {
        must_include: form.mustInclude,
        must_exclude: form.mustExclude,
      },
      assets: form.assets.map(a => ({ file: a.name, type: a.tag, instruction: a.instruction })),
    };
    return JSON.stringify(schema, null, 2);
  };

  const progress = Math.round((step / (STEPS.length - 1)) * 100);

  const stepContent = () => {
    switch (step) {
      case 0: return (
        <>
          <Field label="Project Name" hint="Give this project a short, memorable name">
            <Input value={form.projectName} onChange={set("projectName")} placeholder="e.g. Kensington Penthouse — Living Room" />
          </Field>
          <Field label="Client Brief" hint="In your own words, describe your client — their lifestyle, taste, and what they've asked for. Write it like you're telling a colleague.">
            <Input multiline value={form.clientBrief} onChange={set("clientBrief")}
              placeholder="e.g. A couple in their 40s who entertain often. They love art, travel a lot and want the space to feel warm and curated — not a showroom. They have two young kids so it needs to be practical too." />
          </Field>
          <Field label="Project Type">
            <Chip value={form.projectType} onChange={set("projectType")} options={[
              { value: "residential", label: "Residential", emoji: "🏡" },
              { value: "commercial", label: "Commercial", emoji: "🏢" },
              { value: "hospitality", label: "Hospitality", emoji: "🏨" },
              { value: "retail", label: "Retail", emoji: "🛍️" },
            ]} />
          </Field>
          <Field label="Design Phase">
            <Chip value={form.phase} onChange={set("phase")} options={[
              { value: "concept", label: "Concept" },
              { value: "schematic", label: "Schematic" },
              { value: "design_development", label: "Design Development" },
              { value: "final_render", label: "Final Render" },
            ]} />
          </Field>
        </>
      );
      case 1: return (
        <>
          <Field label="Room Type">
            <Chip value={form.roomType} onChange={set("roomType")} options={[
              { value: "living_room", label: "Living Room", emoji: "🛋️" },
              { value: "bedroom", label: "Bedroom", emoji: "🛏️" },
              { value: "kitchen", label: "Kitchen", emoji: "🍳" },
              { value: "bathroom", label: "Bathroom", emoji: "🚿" },
              { value: "office", label: "Home Office", emoji: "💼" },
              { value: "lobby", label: "Lobby / Entrance", emoji: "🚪" },
              { value: "outdoor", label: "Outdoor", emoji: "🌿" },
            ]} />
          </Field>
          <Field label="Room Dimensions" hint="Approximate is fine — this helps the AI scale furniture correctly">
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#9E9189", marginBottom: 4 }}>LENGTH</div>
                <Input value={form.length} onChange={set("length")} placeholder="e.g. 7.5" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#9E9189", marginBottom: 4 }}>WIDTH</div>
                <Input value={form.width} onChange={set("width")} placeholder="e.g. 5" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#9E9189", marginBottom: 4 }}>CEILING HEIGHT</div>
                <Input value={form.ceilingHeight} onChange={set("ceilingHeight")} placeholder="e.g. 3.2" />
              </div>
              <div style={{ width: 90 }}>
                <div style={{ fontSize: 11, color: "#9E9189", marginBottom: 4 }}>UNIT</div>
                <select value={form.unit} onChange={e => set("unit")(e.target.value)}
                  style={{ width: "100%", padding: "10px 8px", borderRadius: 8, border: "1.5px solid #DDD6CE", fontFamily: "inherit", fontSize: 13, background: "#FDFAF7" }}>
                  <option value="meters">m</option>
                  <option value="feet">ft</option>
                </select>
              </div>
            </div>
          </Field>
          <Field label="Windows & Natural Light" optional hint="Describe window size, position, and any notable light quality">
            <Input value={form.windows} onChange={set("windows")} placeholder="e.g. Two large sash windows on the north wall, arched headers, lots of morning light" />
          </Field>
          <Field label="Existing Finishes to Keep" optional hint="Floors, walls, or architectural details that can't be changed">
            <Input value={form.existingFinishes} onChange={set("existingFinishes")} placeholder="e.g. Original herringbone parquet floor — must be kept and restored" />
          </Field>
        </>
      );
      case 2: return (
        <>
          <Field label="Design Style" hint="Pick one or two that feel right — you can mix">
            <Chip multi value={form.style} onChange={set("style")} options={[
              { value: "contemporary", label: "Contemporary" }, { value: "mid-century_modern", label: "Mid-Century" },
              { value: "maximalist", label: "Maximalist" }, { value: "minimalist", label: "Minimalist" },
              { value: "japandi", label: "Japandi" }, { value: "art_deco", label: "Art Deco" },
              { value: "coastal", label: "Coastal" }, { value: "biophilic", label: "Biophilic" },
              { value: "industrial", label: "Industrial" }, { value: "transitional", label: "Transitional" },
            ]} />
          </Field>
          <Field label="Mood Statement" hint="This is the most powerful field. Describe how the room should FEEL — use sensory language, references to places, films, seasons, memories. The AI will use this above everything else.">
            <Input multiline value={form.moodStatement} onChange={set("moodStatement")}
              placeholder="e.g. Think of a tucked-away Parisian bookshop that doubles as a salon — warm candlelight, patinated brass, stacked books and quiet luxury. The kind of room where time slows down." />
          </Field>
          <Field label="Colour Story" hint="Describe each colour by where it lives in the room — don't just name swatches">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Input value={form.dominantColor} onChange={set("dominantColor")} placeholder="Dominant — e.g. Warm plaster white on walls and ceiling" />
              <Input value={form.secondaryColor} onChange={set("secondaryColor")} placeholder="Secondary — e.g. Deep forest green on joinery and cabinetry" />
              <Input value={form.accentColor} onChange={set("accentColor")} placeholder="Accent — e.g. Burnished brass on hardware and fixtures" />
            </div>
          </Field>
          <Field label="Key Materials" optional>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Input value={form.primaryMaterial} onChange={set("primaryMaterial")} placeholder="Primary surface — e.g. Honed Calacatta marble on fireplace surround" />
              <Input value={form.textiles} onChange={set("textiles")} placeholder="Textiles — e.g. Deep teal velvet sofa, oat linen curtains, sheepskin throws" />
              <Input value={form.metals} onChange={set("metals")} placeholder="Metals — e.g. Unlacquered brass that will patinate naturally" />
            </div>
          </Field>
          <Field label="Designer / Project References" optional hint="Name designers, hotels, films, artists or movements that capture the feel">
            <Input value={form.references} onChange={set("references")} placeholder="e.g. Axel Vervoordt, Hotel Il Pellicano, Wabi-sabi, early Kubrick films" />
          </Field>
        </>
      );
      case 3: return (
        <>
          <Field label="Layout Intent" hint="Describe how the room should be arranged in plain English — zones, flow, focal points">
            <Input multiline value={form.layoutIntent} onChange={set("layoutIntent")}
              placeholder="e.g. Two conversation zones — main seating around the fireplace, a reading nook in the window alcove. Keep a clear path from the door to the terrace." />
          </Field>
          <Field label="Key Furniture Pieces" optional hint="List your hero pieces — include material, finish and rough position if you know it">
            <Input multiline value={form.keyPieces} onChange={set("keyPieces")}
              placeholder="e.g. Three-seat sofa in cognac boucle facing the fireplace. Oval marble coffee table. Walnut sideboard on the west wall. A pair of reading chairs by the window." />
          </Field>
          <Field label="Ambient Lighting" optional hint="Overall light feel — not decorative fixtures, but the general glow of the space">
            <Input value={form.lightingAmbient} onChange={set("lightingAmbient")} placeholder="e.g. Warm recessed LEDs dimmed low, 2700K — feels like late afternoon in autumn" />
          </Field>
          <Field label="Decorative Lighting" optional hint="Statement fixtures — pendants, floor lamps, wall sconces">
            <Input value={form.lightingDecorative} onChange={set("lightingDecorative")} placeholder="e.g. Blown-glass pendant cluster over the dining table, amber tint. Brass picture lights above artworks." />
          </Field>
        </>
      );
      case 4: return (
        <>
          <Field label="Output Type">
            <Chip value={form.outputType} onChange={set("outputType")} options={[
              { value: "photorealistic_render", label: "Photorealistic Render", emoji: "🖼️" },
              { value: "sketch_overlay", label: "Sketch / Concept", emoji: "✏️" },
              { value: "mood_composite", label: "Mood Composite", emoji: "🎭" },
              { value: "360_panorama", label: "360° Panorama", emoji: "🔄" },
            ]} />
          </Field>
          <Field label="Camera Angle">
            <Chip value={form.cameraAngle} onChange={set("cameraAngle")} options={[
              { value: "eye_level", label: "Eye Level" }, { value: "corner_perspective", label: "Corner View" },
              { value: "birds_eye", label: "Bird's Eye" }, { value: "isometric", label: "Isometric" },
            ]} />
          </Field>
          <Field label="Time of Day">
            <Chip value={form.timeOfDay} onChange={set("timeOfDay")} options={[
              { value: "golden_hour_morning", label: "Golden Hour Morning", emoji: "🌅" },
              { value: "midday", label: "Bright Midday", emoji: "☀️" },
              { value: "late_afternoon", label: "Late Afternoon", emoji: "🌇" },
              { value: "dusk", label: "Dusk", emoji: "🌆" },
              { value: "night", label: "Night — Lit Interior", emoji: "🌙" },
            ]} />
          </Field>
          <Field label="Colour Grade / Film Look" optional hint="How should the final image feel tonally? Think of a film or photographer whose colour palette you love.">
            <Input value={form.colorGrade} onChange={set("colorGrade")} placeholder="e.g. Warm push, lifted blacks, slightly desaturated — like a Slim Aarons photograph" />
          </Field>
          <Field label="Must Include" optional hint="Anything the AI absolutely must show — existing artwork, a client's heirloom piece, a structural column">
            <Input value={form.mustInclude} onChange={set("mustInclude")} placeholder="e.g. The client's large-format Basquiat print on the fireplace wall" />
          </Field>
          <Field label="Must Exclude" optional hint="Be blunt — what is off the table entirely?">
            <Input value={form.mustExclude} onChange={set("mustExclude")} placeholder="e.g. No grey tones anywhere. No open shelving. No white leather." />
          </Field>
        </>
      );
      case 5: return (
        <>
          <Field label="Upload Moodboards, Floorplans & References" hint="Drag and drop or click to select. After uploading, tell the AI how to use each file.">
            <label style={{
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              border: "2px dashed #D9CFC4", borderRadius: 12, padding: "32px 20px", cursor: "pointer",
              background: "#FDFAF7", color: "#B0A89F", fontSize: 13, marginBottom: 16, gap: 8,
            }}>
              <span style={{ fontSize: 32 }}>📎</span>
              <span style={{ fontWeight: 600, color: "#7A6E65" }}>Click to attach files</span>
              <span style={{ fontSize: 12 }}>Moodboards, floorplans, site photos, material samples</span>
              <input type="file" multiple accept="image/*,.pdf,.dwg,.svg" onChange={handleFiles} style={{ display: "none" }} />
            </label>
            {form.assets.length === 0 && (
              <div style={{ textAlign: "center", padding: "12px 0", color: "#C2B9B0", fontSize: 13 }}>
                No files attached yet — this step is optional but improves output quality significantly.
              </div>
            )}
            {form.assets.map((a, i) => (
              <FileCard key={i} file={a}
                onRemove={() => setForm(f => ({ ...f, assets: f.assets.filter((_, j) => j !== i) }))}
                tag={a.tag} onTagChange={val => setForm(f => {
                  const assets = [...f.assets]; assets[i] = { ...assets[i], tag: val }; return { ...f, assets };
                })}
                instruction={a.instruction} onInstructionChange={val => setForm(f => {
                  const assets = [...f.assets]; assets[i] = { ...assets[i], instruction: val }; return { ...f, assets };
                })} />
            ))}
          </Field>
        </>
      );
      case 6: {
        const json = buildJSON();
        return (
          <>
            <div style={{
              background: "linear-gradient(135deg, #FDF6EC, #FBF0E4)",
              border: "1.5px solid #E8C87A", borderRadius: 12, padding: "18px 20px", marginBottom: 20,
              display: "flex", gap: 14, alignItems: "flex-start"
            }}>
              <span style={{ fontSize: 28 }}>✨</span>
              <div>
                <div style={{ fontWeight: 700, color: "#8B6914", marginBottom: 4, fontSize: 15 }}>Your prompt is ready!</div>
                <div style={{ color: "#A08030", fontSize: 13, lineHeight: 1.6 }}>
                  Copy the JSON below and paste it directly into your AI design tool. The more fields you filled in, the more precise and tailored your result will be.
                </div>
              </div>
            </div>
            <div style={{ position: "relative" }}>
              <button onClick={() => { navigator.clipboard.writeText(json); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                style={{
                  position: "absolute", top: 12, right: 12, zIndex: 2,
                  background: copied ? "#8BAF9A" : "#C9A96E", color: "#fff",
                  border: "none", borderRadius: 8, padding: "8px 16px",
                  fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer",
                  letterSpacing: 0.5, transition: "background .2s",
                }}>
                {copied ? "✓ Copied!" : "Copy Prompt"}
              </button>
              <pre style={{
                background: "#1A1510", color: "#E8C87A", borderRadius: 12,
                padding: "48px 20px 20px", fontSize: 11.5, lineHeight: 1.8,
                overflowX: "auto", whiteSpace: "pre-wrap", fontFamily: "Courier New, monospace",
                maxHeight: 400, overflowY: "auto", margin: 0,
              }}>
                {json}
              </pre>
            </div>
            <div style={{ marginTop: 16, padding: "14px 18px", background: "#F5F0EC", borderRadius: 10, fontSize: 12, color: "#8A7E76", lineHeight: 1.7 }}>
              💡 <strong>Tip:</strong> Paste this into Midjourney, Adobe Firefly, or any AI design platform's prompt or system context field. For best results, also attach your uploaded moodboard and floorplan files directly to the AI tool alongside this prompt.
            </div>
          </>
        );
      }
      default: return null;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F2ECE5", fontFamily: "Georgia, 'Times New Roman', serif", display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 16px 60px" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 32, maxWidth: 520 }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: "#B0A89F", textTransform: "uppercase", marginBottom: 8 }}>Interior Design AI Studio</div>
        <h1 style={{ fontSize: 28, fontWeight: 400, color: "#2D2520", margin: "0 0 8px", letterSpacing: 0.5 }}>Design Prompt Builder</h1>
        <p style={{ fontSize: 14, color: "#9E9189", margin: 0, lineHeight: 1.7 }}>Answer a few simple questions and we'll build your AI prompt automatically</p>
      </div>

      {/* Progress bar */}
      <div style={{ width: "100%", maxWidth: 600, marginBottom: 8 }}>
        <div style={{ height: 4, background: "#E0D8D0", borderRadius: 100, overflow: "hidden" }}>
          <div style={{ height: "100%", background: "linear-gradient(90deg, #C9A96E, #D4B87A)", borderRadius: 100, width: `${progress}%`, transition: "width .4s ease" }} />
        </div>
      </div>

      {/* Step pills */}
      <div style={{ display: "flex", gap: 6, marginBottom: 28, flexWrap: "wrap", justifyContent: "center", maxWidth: 620 }}>
        {STEPS.map((s, i) => (
          <button key={s.id} onClick={() => setStep(i)}
            style={{
              padding: "5px 12px", borderRadius: 100,
              background: i === step ? "#2D2520" : i < step ? "#E8DDD0" : "#EDE6DC",
              color: i === step ? "#F2ECE5" : i < step ? "#8B6914" : "#B0A89F",
              border: "none", fontFamily: "inherit", fontSize: 11, cursor: "pointer",
              letterSpacing: 0.5, fontWeight: i === step ? 700 : 400, transition: "all .15s",
            }}>
            {i < step ? "✓ " : ""}{s.emoji} {s.title}
          </button>
        ))}
      </div>

      {/* Card */}
      <div style={{ width: "100%", maxWidth: 600, background: "#fff", borderRadius: 16, boxShadow: "0 4px 40px rgba(0,0,0,0.06)", overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg, #2D2520 0%, #3D3028 100%)", padding: "20px 28px" }}>
          <div style={{ fontSize: 22 }}>{STEPS[step].emoji}</div>
          <div style={{ color: "#E8C87A", fontSize: 17, fontWeight: 600, marginTop: 4 }}>{STEPS[step].title}</div>
          <div style={{ color: "#9E8E82", fontSize: 13, marginTop: 2 }}>{STEPS[step].hint}</div>
        </div>
        <div style={{ padding: "28px 28px 20px" }}>
          {stepContent()}
        </div>
      </div>

      {/* Navigation */}
      <div style={{ display: "flex", gap: 12, marginTop: 20, maxWidth: 600, width: "100%", justifyContent: "space-between" }}>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          style={{
            padding: "12px 28px", borderRadius: 10, border: "1.5px solid #D9CFC4",
            background: "#fff", color: step === 0 ? "#D9CFC4" : "#7A6E65",
            fontFamily: "inherit", fontSize: 14, cursor: step === 0 ? "default" : "pointer",
          }}>
          ← Back
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
            style={{
              padding: "12px 32px", borderRadius: 10, border: "none",
              background: "linear-gradient(135deg, #C9A96E, #D4B87A)",
              color: "#fff", fontFamily: "inherit", fontSize: 14, fontWeight: 700,
              cursor: "pointer", boxShadow: "0 2px 12px rgba(201,169,110,0.3)",
            }}>
            Continue →
          </button>
        ) : (
          <button onClick={() => setStep(0)}
            style={{
              padding: "12px 28px", borderRadius: 10, border: "1.5px solid #C9A96E",
              background: "transparent", color: "#C9A96E",
              fontFamily: "inherit", fontSize: 14, cursor: "pointer",
            }}>
            Start New Project
          </button>
        )}
      </div>
    </div>
  );
}