type Props = {
  value: string;
  sentence: string;
  onChange: (value: string) => void;
};

export default function TypingInput({ value, sentence, onChange }: Props) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // Disable paste
    if ((e.ctrlKey || e.metaKey) && e.key === "v") {
      e.preventDefault();
      return;
    }

    // Prevent typing beyond sentence length
    if (e.key.length === 1 && value.length >= sentence.length) {
      e.preventDefault();
      return;
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange(e.target.value);
  }

  return (
    <input
      type="text"
      value={value}
      onKeyDown={handleKeyDown}
      onChange={handleChange}
      className="border px-4 py-2 font-mono text-lg"
      autoFocus
      spellCheck={false}
    />
  );
}
