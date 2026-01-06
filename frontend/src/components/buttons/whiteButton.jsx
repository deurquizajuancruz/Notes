const WhiteButton = ({ text, classAttr = null, onClick = null }) => {
    return (
        <button className={`bg-white text-black px-4 py-2 rounded hover:cursor-pointer hover:scale-102 transition font-semibold${classAttr ? ' ' + classAttr : ''} hover:bg-gray-200`}
            onClick={onClick}>
            {text}
        </button>
    );
}

export default WhiteButton;