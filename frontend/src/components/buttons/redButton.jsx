const RedButton = ({ text, onClick = null, classAttr = null }) => {
    return (
        <button className={`bg-red-600 px-2 py-2 text-white rounded hover:cursor-pointer hover:bg-red-700 hover:scale-102 transition font-semibold${classAttr ? ' ' + classAttr : ''}`} 
            onClick={onClick}>
            {text}
        </button>
    )
}

export default RedButton;