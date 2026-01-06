const NoteButton = ({ onClick, label, show }) => {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className="bg-white hover:bg-gray-100 text-black rounded-full p-2 shadow hover:cursor-pointer"
        >
            <span role="img" aria-hidden>{show}</span>
        </button>
    )
}

export default NoteButton;