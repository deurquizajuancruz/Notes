import BlueButton from "../buttons/blueButton";
import Categories from "../categories/categories";
import Note from "./note";
import { use, useEffect, useState } from "react";
import { toast } from "react-toastify";
import WriteNote from "./writeNote";
import { API_BASE_URL } from "../../config";

const LandingPage = ({ searchQuery = '' }) => {
    const [notes, setNotes] = useState([]);
    const [activeFilter, setActiveFilter] = useState('all');
    const [categories, setCategories] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [sort, setSort] = useState('updated_desc');
    const [stats, setStats] = useState(null);

    useEffect(() => {
        retrieveNotes();
    }, [activeFilter, sort, searchQuery]);

    useEffect(() => {
        getCategories();
    }, []);

    useEffect(() => {
        getStats();
    }, [notes.length]);

    const retrieveNotes = async () => {
        try {
            // Always use search endpoint to support sorting
            const url = `${API_BASE_URL}/notes/search?q=${encodeURIComponent(searchQuery || '')}&state=${activeFilter === 'all' ? '' : activeFilter}&sort=${sort}`
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (data.success || data.notes) {
                setNotes(data.notes || []);
            } else {
                toast.error(`Error retrieving notes: ${data.detail}`, {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error(`Error retrieving notes: ${error.message}`, {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    const retrieveNotesByCategory = async (categoryId) => {
        // toggle: if same category clicked again, reset to all
        if (selectedCategoryId === categoryId) {
            setSelectedCategoryId(null);
            setActiveFilter('all');
            retrieveNotes();
            return;
        }
        setSelectedCategoryId(categoryId);
        try {
            const response = await fetch(`${API_BASE_URL}/notes/getNotesByCategory/${categoryId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (data.success) {
                setNotes(data.notes);
            } else {
                toast.error(`Error retrieving notes by category: ${data.detail}`, {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error(`Error retrieving notes by category: ${error.message}`, {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    const getCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/categories/getCategories`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.categories) {
                setCategories(data.categories);
            }
        } catch (error) {
            toast.error(`There was an error retrieving the categories.`, {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    const getStats = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/notes/stats`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });
            const data = await response.json();
            if (data.success) {
                setStats(data.stats);
            }
        } catch (error) {
            // Non-blocking
        }
    }

    return (
        <div className="bg-white pt-8 mb-14 pb-14">
            <h1 className="text-3xl font-bold text-gray-800 mb-6 ml-8"> Welcome </h1>
            <div className="flex flex-col md:flex-row">
                    <div className="w-full md:w-1/3 pb-6 pl-6 pr-6 md:max-h-[calc(100vh-10rem)] md:min-h-0">
                    <WriteNote onNoteAdded={retrieveNotes} categories={categories}/>
                    <Categories onCategoryAdded={getCategories} categories={categories} selectedCategoryId={selectedCategoryId} onCategoryClick={(id) => retrieveNotesByCategory(id)} />
                </div>

                <div className="w-2/3 md:w-2/3 ml-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">
                        Your notes:
                    </h2>
                    {stats && (
                        <div className="mb-4 text-sm text-gray-700">
                            <span className="mr-4">Total: <strong>{stats.total}</strong></span>
                            <span className="mr-4">Active: <strong>{stats.active}</strong></span>
                            <span className="mr-4">Archived: <strong>{stats.archived}</strong></span>
                        </div>
                    )}
                    <div className="flex flex-row items-center mb-4 space-x-4">
                        <BlueButton
                            text={"All notes"}
                            classAttr={"hover:bg-blue-400"}
                            isActive={activeFilter === 'all'}
                            onClickFunction={() => { setActiveFilter('all'); retrieveNotes(); }}
                        />
                        <BlueButton
                            text={"Active notes"}
                            classAttr={"hover:bg-blue-400"}
                            isActive={activeFilter === 'active'}
                            onClickFunction={() => { setActiveFilter('active'); retrieveNotes(); }}
                        />
                        <BlueButton
                            text={"Archived notes"}
                            classAttr={"hover:bg-blue-400"}
                            isActive={activeFilter === 'archived'}
                            onClickFunction={() => { setActiveFilter('archived'); retrieveNotes(); }}
                        />
                        <select
                            aria-label="Sort notes"
                            className="px-2 py-2 rounded border border-gray-300"
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                        >
                            <option value="updated_desc">Newest updated</option>
                            <option value="created_desc">Newest created</option>
                            <option value="title_asc">Title A-Z</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-6 overflow-hidden">
                        {notes.map((note) => (
                            <Note key={note.id} note={note} allCategories={categories} onChangeFunc={retrieveNotes} />
                        ))}
                    </div>

                    {notes.length === 0 && (
                        <p className="text-gray-500 flex justify-center items-center mt-40">
                            You have no notes yet. Start by adding a new note!
                        </p>
                    )}

                </div>
            </div>
        </div>
    )
}

export default LandingPage;