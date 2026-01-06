const Header = ({ onSearch }) => {
    const handleInput = (e) => {
        const q = e.target.value || ''
        if (typeof onSearch === 'function') onSearch(q)
    }

    return (
        <header className="bg-[#fed533] p-4 flex items-center justify-between">
            <div className="text-3xl font-bold hover:cursor-pointer" onClick={() => window.location.href = "/"}>
                eNOTErs
            </div>
            <div className="flex items-center gap-3">
                <input
                    type="text"
                    placeholder="Search notes..."
                    onChange={handleInput}
                    className="px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                    aria-label="Search notes"
                />
            </div>
        </header>
    )
}

export default Header