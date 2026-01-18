type Props = {
  sentence: string;
  input: string;
  loading?: boolean;
};

export default function SentenceDisplay({ sentence, input, loading }: Props) {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-24">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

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
