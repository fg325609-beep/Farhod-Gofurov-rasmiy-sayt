// Sarlavhani soʻzlarga boʻlib, har birini niqob ichidan koʻtaradi (AOS «words»).
// Ekran oʻquvchilar toʻliq matnni yashirin nusxadan oʻqiydi.
// oʻ, gʻ dagi «ʻ» yirik sarlavhada keyingi harfga tegib qolmasin.
export function okina(word) {
  return word.split('ʻ').flatMap((part, i) =>
    i
      ? [
          <span key={i} style={{ marginInline: '0 0.04em' }}>
            ʻ
          </span>,
          part,
        ]
      : [part],
  );
}

export default function RevealText({ as: Tag = 'h2', text, className, delay = 0, id }) {
  const words = String(text).split(/\s+/).filter(Boolean);
  return (
    <Tag className={className} data-aos="words" data-aos-delay={delay || undefined} id={id}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="rt-w">
              <span className="rt-i" style={{ '--wi': i }}>
                {okina(w)}
              </span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
