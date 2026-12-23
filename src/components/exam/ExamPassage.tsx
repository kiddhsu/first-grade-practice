/** 閱讀短文：固定在題目上方（捲動時也看得到），highlight 是這一小題問到的句子 */
export function ExamPassage({
  passage,
  highlight,
}: {
  passage: { title?: string; text: string }
  highlight?: string
}) {
  const at = highlight ? passage.text.indexOf(highlight) : -1
  return (
    <div className="exam-passage">
      {passage.title && <p className="exam-passage__title">{passage.title}</p>}
      <p className="exam-passage__text">
        {at < 0 ? (
          passage.text
        ) : (
          <>
            {passage.text.slice(0, at)}
            <mark>{highlight}</mark>
            {passage.text.slice(at + highlight!.length)}
          </>
        )}
      </p>
    </div>
  )
}
