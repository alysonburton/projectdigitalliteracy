const cues = [
  { id: "stop", number: "01", title: "Stop", text: "Leave the link alone.", matches: /red felt octagon|raises.*hand.*pause/i },
  { id: "check", number: "02", title: "Check", text: "Look at what they're asking for.", matches: /magnifying glass/i },
  { id: "verify", number: "03", title: "Verify", text: "Use a source you already trust.", matches: /rotary phone/i },
];

export function cueFor(alt) {
  return cues.find((cue) => cue.matches.test(alt));
}

export default function Illustration({ alt }) {
  const cue = cueFor(alt);
  if (!cue) return null;
  return (
    <figure className={`step-cue step-${cue.id}`} id={`${cue.id}-cue`} tabIndex={-1}>
      <div className="step-copy">
        <p className="eyebrow">Step {cue.number}</p>
        <strong>{cue.title}</strong>
        <p>{cue.text}</p>
      </div>
      <img src={import.meta.env.BASE_URL + `porter/porter-${cue.id}.png`} alt="" width="900" height="900" />
    </figure>
  );
}
