type Props = {
  sentence: string;
  input: string;
};

export default function SentenceDisplay({ sentence, input }: Props) {
  return (
    <div className="text-xl font-mono text-center">
      {sentence.split("").map((char, index) => {
        let className = "";

        if (index < input.length) {
          className =
            input[index] === char ? "text-green-500" : "underline text-red-500";
        } else if (index === input.length) {
          className = "underline";
        }

        return (
          <span key={index} className={className}>
            {char}
          </span>
        );
      })}
    </div>
  );
}
