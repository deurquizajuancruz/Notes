import BlueButton from "../buttons/blueButton";
import CategoryButton from "../categories/categoryButton";
import CategoryTag from "../categories/categoryTag";
import NoteButton from "../buttons/noteButton";
import RedButton from "../buttons/redButton";
import { toast } from 'react-toastify';
import { useEffect, useState } from "react";
import WhiteButton from "../buttons/whiteButton";
import { API_BASE_URL } from "../../config";

const Note = ({ note, onChangeFunc, allCategories = [] }) => {
    const [deleteNote, setDeleteNote] = useState(false);
    const [archiveNote, setArchiveNote] = useState(false);
    const [editNote, setEditNote] = useState(false);
    const [text, setText] = useState(note.content);
    const [title, setTitle] = useState(note.title);
    const [oldTitle, setOldTitle] = useState(note.title);
    const [oldContent, setOldContent] = useState(note.content);
    const [categories, setCategories] = useState([]);
    const [addCatId, setAddCatId] = useState('');

    let headerBgColor;
    let noteColor;
    if (note.state == "active") {
        headerBgColor = "bg-[#fed533]";
        noteColor = "bg-white";
    } else {
        headerBgColor = "bg-gray-400";
        noteColor = "bg-gray-200";
    }

    useEffect(() => {
        getCategories();
    }, [])

    const updateNote = async () => {
        setEditNote(false);

        const updatedNote = {
            title: title,
            content: text
        };

        try {
            const response = await fetch(`${API_BASE_URL}/notes/updateNote/${note.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(updatedNote)
            });

            const data = await response.json();
            if (data.success) {
                toast.success('Note updated successfully!', {
                    position: "bottom-right",
                    autoClose: 3000,
                });

            } else {
                toast.error('Failed to update note.', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error('An error occurred while updating the note.', {
                position: "bottom-right",
                autoClose: 3000,
            });
        }

    }

    const changeState = async () => {
        setArchiveNote(false);
        try {
            const response = await fetch(`${API_BASE_URL}/notes/changeState/${note.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await response.json();
            if (data.success) {
                toast.success('Note state changed successfully!', {
                    position: "bottom-right",
                    autoClose: 3000,
                });

                if (onChangeFunc) {
                    onChangeFunc();
                }

            } else {
                toast.error('Failed to change note state.', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error('An error occurred while changing the note state.', {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    const deleteNoteFunc = async () => {
        setDeleteNote(false);
        try {
            const response = await fetch(`${API_BASE_URL}/notes/deleteNote/${note.id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
            });
            const data = await response.json();
            if (data.success) {
                toast.success('Note deleted successfully!', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
                if (onChangeFunc) {
                    onChangeFunc();
                }
            } else {
                toast.error('Failed to delete note.', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error('An error occurred while deleting the note.', {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    const getCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/categories/getCategoryFromNote/${note.id}`, {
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
            toast.error('An error occurred while fetching categories.', {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    const removeCategory = async (categoryId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/notes/removeCategory/${note.id}/${categoryId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.success) {
                toast.success('Category removed successfully!', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
                setCategories((prevCategories) => prevCategories.filter((cat) => cat.id !== categoryId));
            } else {
                toast.error(`Failed to remove category. ${data.detail}`, {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error('An error occurred while removing the category.', {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    const addCategory = async () => {
        if (!addCatId) return;
        try {
            const response = await fetch(`${API_BASE_URL}/notes/addCategory/${note.id}/${addCatId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.success) {
                toast.success('Category added!', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
                // Update local categories
                const newCat = allCategories.find(c => String(c.id) === String(addCatId));
                if (newCat) setCategories(prev => [...prev, newCat]);
                setAddCatId('');
            } else {
                toast.error(`Failed to add category. ${data.detail}`, {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error('An error occurred while adding the category.', {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    return (
        <div className="flex flex-col rounded-2xl border border-gray-300 shadow-lg overflow-hidden h-64 sm:h-80 hover:scale-102 transition-transform duration-200 ease-in-out">
            <div className={`flex items-center justify-between p-3 ${headerBgColor} border-b border-gray-400 relative z-10`}>
                {!editNote && (
                    <h1 className="text-xl font-bold text-black ml-2 truncate">
                        {title}
                    </h1>
                )}
                {editNote && (
                    <input
                        className="text-base font-bold text-black ml-2 px-2 py-1 rounded border border-blue-400 
                        focus:outline-none focus:ring-2 focus:ring-blue-400 
                        hover:border-blue-500 hover:shadow-sm transition-colors duration-150 ease-in-out
                        shrink w-[30vw] sm:w-[20vw] md:w-[15vw] max-w-[150px] min-w-20"
                        placeholder={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                        }}
                    />
                )}
                {(!deleteNote && !archiveNote && !editNote) && (
                    <div className="flex flex-row space-x-2 mr-2">
                        {note.state === "active" && (
                            <NoteButton onClick={() => { setEditNote(true); setOldTitle(title); setOldContent(text); }} label="Edit note" show={"✏️"} />
                        )}
                        <NoteButton onClick={() => { setArchiveNote(true); }} label="Archive note" show={"📦"} />
                        <NoteButton onClick={() => { setDeleteNote(true); }} label="Delete note" show={"🗑️"} />
                    </div>
                )}
                {deleteNote && (
                    <div className="flex flex-row space-x-2 mr-2">
                        <WhiteButton onClick={() => setDeleteNote(false)} text={"Cancel"} />
                        <RedButton onClick={() => deleteNoteFunc()} text={"Confirm"} />
                    </div>
                )}
                {archiveNote && (
                    <div className="flex flex-row space-x-2 mr-2">
                        <WhiteButton onClick={() => { setArchiveNote(false); }} text={"Cancel"} />
                        <BlueButton onClickFunction={() => { changeState(); }} text={"Confirm"} />
                    </div>
                )}
                {editNote && (
                    <div className="flex flex-row space-x-2 mr-2">
                        <WhiteButton onClick={() => { setEditNote(false); setTitle(oldTitle); setText(oldContent); }} text={"Cancel"} />
                        <BlueButton onClickFunction={() => { updateNote(); }} text={"Confirm"} />
                    </div>
                )}
            </div>

            <div className={`grow ${noteColor} p-4 relative overflow-y-auto`}>
                {!editNote && (
                    <>
                        {categories.length > 0 && (
                            <div className="mb-2 flex flex-row justify-start flex-wrap gap-2">
                                {categories.map(cat => (
                                    <div key={cat.id} className="mr-2">
                                        <CategoryTag name={cat.name} color={cat.color} />
                                    </div>
                                ))}
                            </div>
                        )}

                        <p className="text-black leading-[30px] pb-4 whitespace-pre-wrap">
                            {text}
                        </p>
                    </>
                )}
                {editNote && (
                    <>
                        {categories.length > 0 && (
                            <div className="mb-2 flex flex-row justify-start flex-wrap gap-2">
                                {categories.map(cat => (
                                    <div key={cat.id} className="mr-2">
                                        <CategoryButton name={cat.name} color={cat.color} deleteButton={true} onClickFunction={() => removeCategory(cat.id)} />
                                    </div>
                                ))}
                            </div>
                        )}
                        {/* Add category selector */}
                        {allCategories.length > 0 && (
                            <div className="mb-3 flex items-center gap-2">
                                <select
                                    className="px-2 py-2 rounded border border-gray-300"
                                    value={addCatId}
                                    onChange={(e) => setAddCatId(e.target.value)}
                                >
                                    <option value="">Add category...</option>
                                    {allCategories
                                        .filter(ac => !categories.some(c => c.id === ac.id))
                                        .map(ac => (
                                            <option key={ac.id} value={ac.id}>{ac.name}</option>
                                        ))}
                                </select>
                                <BlueButton text={"Add"} onClickFunction={addCategory} />
                            </div>
                        )}
                        <textarea
                            className="w-full h-full p-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-blue-400 hover:shadow-sm transition-colors duration-150 ease-in-out"
                            value={text}
                            onChange={(e) => {
                                setText(e.target.value);
                            }}
                        ></textarea>
                    </>
                )}
            </div>

            <span className="text-gray-500 text-sm italic border-gray-400 border-b">
                <p className="ml-2">
                    Created on: {note.date_created.split('-').reverse().join('/')}
                </p>
            </span>
            <span className="text-gray-500 text-sm italic ml-2">Updated on: {note.date_updated.split('-').reverse().join('/')}</span>
        </div>
    );
};

export default Note;