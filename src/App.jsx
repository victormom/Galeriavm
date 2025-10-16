import React, { useState } from 'react';
import { Plus, Folder, Image, Book, Share2, ChevronRight, Calendar, X, FolderOpen, Upload, Sparkles, Heart } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState('photos');
  const [view, setView] = useState('main');
  const [allPhotos, setAllPhotos] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [showCreateParentModal, setShowCreateParentModal] = useState(false);
  const [showCreateSubModal, setShowCreateSubModal] = useState(false);
  const [selectedParentForSub, setSelectedParentForSub] = useState(null);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [expandedAlbums, setExpandedAlbums] = useState([]);

  const colorOptions = [
    'from-purple-500 to-pink-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-red-600',
    'from-indigo-500 to-purple-600',
    'from-rose-500 to-pink-600'
  ];

  const createParentAlbum = () => {
    if (!newAlbumName.trim()) return;
    const newAlbum = {
      id: Date.now(),
      name: newAlbumName,
      type: 'parent',
      color: colorOptions[Math.floor(Math.random() * colorOptions.length)],
      subAlbums: []
    };
    setAlbums([...albums, newAlbum]);
    setNewAlbumName('');
    setShowCreateParentModal(false);
  };

  const createSubAlbum = () => {
    if (!newAlbumName.trim() || !selectedParentForSub) return;
    const newSub = {
      id: Date.now(),
      name: newAlbumName,
      parentId: selectedParentForSub.id,
      parentName: selectedParentForSub.name
    };
    setAlbums(albums.map(album => {
      if (album.id === selectedParentForSub.id) {
        return { ...album, subAlbums: [...album.subAlbums, newSub] };
      }
      return album;
    }));
    setNewAlbumName('');
    setShowCreateSubModal(false);
    setSelectedParentForSub(null);
  };

  const handlePhotoUpload = (e, subAlbum) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newPhoto = {
          id: Date.now() + Math.random(),
          url: event.target.result,
          name: file.name,
          date: new Date(),
          albumId: subAlbum.id,
          albumName: subAlbum.name,
          parentAlbumId: subAlbum.parentId,
          parentAlbumName: subAlbum.parentName,
          tags: [subAlbum.parentName, subAlbum.name]
        };
        setAllPhotos(prev => [...prev, newPhoto]);
      };
      reader.readAsDataURL(file);
    });
  };

  const groupPhotosByDate = () => {
    const sorted = [...allPhotos].sort((a, b) => b.date - a.date);
    const grouped = {};
    sorted.forEach(photo => {
      const dateKey = photo.date.toLocaleDateString('es-MX', { 
        year: 'numeric', month: 'long', day: 'numeric' 
      });
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(photo);
    });
    return grouped;
  };

  const getPhotosForSubAlbum = (subAlbumId) => {
    return allPhotos.filter(photo => photo.albumId === subAlbumId);
  };

  const toggleAlbumExpand = (albumId) => {
    setExpandedAlbums(prev => 
      prev.includes(albumId) ? prev.filter(id => id !== albumId) : [...prev, albumId]
    );
  };

  const PhotosView = () => {
    const groupedPhotos = groupPhotosByDate();
    const dateKeys = Object.keys(groupedPhotos);

    if (allPhotos.length === 0) {
      return (
        <div className="text-center py-32">
          <div className="bg-gradient-to-br from-purple-100 to-pink-100 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Image size={64} className="text-purple-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Tu galería está vacía</h2>
          <p className="text-gray-500 text-lg">Comienza subiendo fotos desde la sección de Álbumes</p>
        </div>
      );
    }

    return (
      <div className="space-y-12">
        {dateKeys.map((dateKey) => (
          <div key={dateKey}>
            <div className="flex items-center gap-3 mb-6 sticky top-20 bg-gradient-to-r from-white via-white to-transparent py-3 z-10 backdrop-blur-sm">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg shadow-md">
                <Calendar size={20} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">{dateKey}</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-purple-200 to-transparent"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {groupedPhotos[dateKey].map((photo) => (
                <div key={photo.id} className="group relative aspect-square rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-300">
                  <img src={photo.url} alt={photo.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <div className="flex flex-wrap gap-2 mb-2">
                        {photo.tags.map((tag, idx) => (
                          <span key={idx} className="bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium border border-white/30">{tag}</span>
                        ))}
                      </div>
                      <p className="text-white text-xs truncate opacity-80">{photo.name}</p>
                    </div>
                  </div>
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Heart size={20} className="text-white drop-shadow-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const AlbumsView = () => {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Sparkles className="text-purple-500" size={32} />
              Mis Álbumes
            </h2>
            <p className="text-gray-500 mt-1">Organiza tus recuerdos de forma especial</p>
          </div>
          <button onClick={() => setShowCreateParentModal(true)} className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-105">
            <Plus size={20} />
            Crear Álbum
          </button>
        </div>

        <div className="space-y-6">
          {albums.map((album) => {
            const totalPhotos = album.subAlbums.reduce((sum, sub) => sum + getPhotosForSubAlbum(sub.id).length, 0);
            const isExpanded = expandedAlbums.includes(album.id);

            return (
              <div key={album.id} className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-300">
                <div onClick={() => toggleAlbumExpand(album.id)} className={`bg-gradient-to-r ${album.color} p-6 relative overflow-hidden cursor-pointer transition-all duration-300`}>
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
                  </div>
                  <div className="relative flex justify-between items-center">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl shadow-lg">
                        {isExpanded ? <FolderOpen size={40} className="text-white" /> : <Folder size={40} className="text-white" />}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-white mb-1">{album.name}</h3>
                        <p className="text-white/80 text-sm font-medium">{album.subAlbums.length} subálbumes • {totalPhotos} fotos</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={(e) => { e.stopPropagation(); setSelectedParentForSub(album); setShowCreateSubModal(true); }} className="flex items-center gap-2 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-4 py-3 rounded-xl transition-all border border-white/30 shadow-lg">
                        <Plus size={18} />
                        Nuevo Subálbum
                      </button>
                      <div className="bg-white/20 backdrop-blur-md p-2 rounded-lg border border-white/30">
                        <ChevronRight size={24} className={`text-white transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`overflow-hidden transition-all duration-500 ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="p-6 bg-gradient-to-b from-gray-50 to-white">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {album.subAlbums.map((subAlbum) => {
                        const photos = getPhotosForSubAlbum(subAlbum.id);
                        const coverPhoto = photos[0];
                        return (
                          <div key={subAlbum.id} className="bg-white rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 border-2 border-gray-100 hover:border-purple-300 group">
                            <div onClick={() => { setSelectedAlbum(subAlbum); setView('album-detail'); }} className="h-52 relative cursor-pointer overflow-hidden">
                              {coverPhoto ? (
                                <>
                                  <img src={coverPhoto.url} alt={subAlbum.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                </>
                              ) : (
                                <div className={`w-full h-full bg-gradient-to-br ${album.color} flex items-center justify-center`}>
                                  <FolderOpen size={56} className="text-white/40" />
                                </div>
                              )}
                              <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1 border border-white/20">
                                <Image size={14} />
                                {photos.length}
                              </div>
                            </div>
                            <div className="p-5">
                              <h4 className="font-bold text-gray-800 mb-2 text-lg group-hover:text-purple-600 transition-colors">{subAlbum.name}</h4>
                              <p className="text-sm text-gray-500 mb-4">{photos.length} fotos</p>
                              <div className="flex gap-2">
                                <label className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all shadow-md hover:shadow-lg transform hover:scale-105">
                                  <Upload size={16} />
                                  Subir
                                  <input type="file" multiple accept="image/*" onChange={(e) => handlePhotoUpload(e, subAlbum)} className="hidden" />
                                </label>
                                {photos.length > 0 && (
                                  <button onClick={() => { setSelectedAlbum(subAlbum); setView('book'); }} className="flex items-center gap-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:scale-105">
                                    <Book size={16} />
                                    Libro
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {album.subAlbums.length === 0 && (
                        <div className="col-span-full text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                          <FolderOpen size={48} className="mx-auto text-gray-400 mb-3" />
                          <p className="text-gray-500 font-medium">No hay subálbumes todavía</p>
                          <p className="text-gray-400 text-sm mt-1">Crea uno para comenzar a organizar tus fotos</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {albums.length === 0 && (
            <div className="text-center py-32">
              <div className="bg-gradient-to-br from-purple-100 to-pink-100 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Folder size={64} className="text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-700 mb-3">Comienza tu colección</h3>
              <p className="text-gray-500 mb-6">Crea tu primer álbum para organizar tus mejores momentos</p>
              <button onClick={() => setShowCreateParentModal(true)} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all">
                Crear Primer Álbum
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const AlbumDetailView = () => {
    if (!selectedAlbum) return null;
    const photos = getPhotosForSubAlbum(selectedAlbum.id);
    return (
      <div className="space-y-6">
        <button onClick={() => { setView('main'); setSelectedAlbum(null); }} className="text-purple-600 hover:text-purple-800 flex items-center gap-2 font-medium group">
          <ChevronRight size={20} className="transform rotate-180 group-hover:-translate-x-1 transition-transform" />
          Volver a álbumes
        </button>
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 shadow-xl text-white">
          <p className="text-purple-200 text-sm font-medium mb-2">{selectedAlbum.parentName}</p>
          <h1 className="text-4xl font-bold mb-3">{selectedAlbum.name}</h1>
          <p className="text-white/80 text-lg">{photos.length} fotos en este álbum</p>
          <div className="flex gap-3 mt-6">
            <label className="flex items-center gap-2 bg-white/20 backdrop-blur-md hover:bg-white/30 border border-white/30 px-6 py-3 rounded-xl cursor-pointer transition-all shadow-lg">
              <Upload size={20} />
              Subir fotos
              <input type="file" multiple accept="image/*" onChange={(e) => handlePhotoUpload(e, selectedAlbum)} className="hidden" />
            </label>
            {photos.length > 0 && (
              <>
                <button onClick={() => setView('book')} className="flex items-center gap-2 bg-white/20 backdrop-blur-md hover:bg-white/30 border border-white/30 px-6 py-3 rounded-xl transition-all shadow-lg">
                  <Book size={20} />
                  Ver como Libro
                </button>
                <button className="flex items-center gap-2 bg-white/20 backdrop-blur-md hover:bg-white/30 border border-white/30 px-6 py-3 rounded-xl transition-all shadow-lg">
                  <Share2 size={20} />
                  Compartir
                </button>
              </>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="aspect-square rounded-xl overflow-hidden hover:shadow-xl transition-all cursor-pointer shadow-md group">
              <img src={photo.url} alt={photo.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            </div>
          ))}
          {photos.length === 0 && (
            <div className="col-span-full text-center py-24 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
              <Image size={64} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 font-medium text-lg">Este álbum está vacío</p>
              <p className="text-gray-400 mt-2">Sube tus primeras fotos para comenzar</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const BookView = () => {
    if (!selectedAlbum) return null;
    const photos = getPhotosForSubAlbum(selectedAlbum.id);
    const totalPages = Math.ceil(photos.length / 2);
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-950 via-amber-900 to-stone-900 p-8 -m-8">
        <div className="max-w-7xl mx-auto">
          <button onClick={() => setView('album-detail')} className="text-amber-300 hover:text-amber-100 mb-8 flex items-center gap-2 font-medium text-lg group">
            <ChevronRight size={24} className="transform rotate-180 group-hover:-translate-x-1 transition-transform" />
            Cerrar libro
          </button>
          <div className="text-center mb-10">
            <p className="text-amber-400/80 text-sm font-serif tracking-widest uppercase mb-2">{selectedAlbum.parentName}</p>
            <h1 className="text-5xl font-bold text-amber-100 font-serif mb-2">{selectedAlbum.name}</h1>
            <div className="w-32 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto"></div>
          </div>
          <div className="relative">
            <div className="bg-gradient-to-b from-amber-900 to-amber-950 rounded-3xl shadow-2xl p-10 border-8 border-amber-800 relative overflow-hidden">
              <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
              </div>
              <div className="relative grid grid-cols-2 gap-8 min-h-[600px]">
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-6 shadow-inner border-r-4 border-amber-300">
                  {photos[currentPage * 2] ? (
                    <div className="w-full h-full flex flex-col">
                      <img src={photos[currentPage * 2].url} alt="Foto" className="w-full flex-1 object-contain rounded" />
                      <p className="text-center text-sm text-amber-700 mt-3 font-serif italic">{photos[currentPage * 2].name}</p>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-amber-400">
                      <p className="font-serif italic">Página vacía</p>
                    </div>
                  )}
                </div>
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-6 shadow-inner border-l-4 border-amber-300">
                  {photos[currentPage * 2 + 1] ? (
                    <div className="w-full h-full flex flex-col">
                      <img src={photos[currentPage * 2 + 1].url} alt="Foto" className="w-full flex-1 object-contain rounded" />
                      <p className="text-center text-sm text-amber-700 mt-3 font-serif italic">{photos[currentPage * 2 + 1].name}</p>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-amber-400">
                      <p className="font-serif italic">Página vacía</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="relative flex justify-between items-center mt-6">
                <button onClick={() => setCurrentPage(Math.max(0, currentPage - 1))} disabled={currentPage === 0} className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-colors font-serif">
                  ← Anterior
                </button>
                <span className="text-white font-semibold font-serif">Página {currentPage + 1} de {totalPages || 1}</span>
                <button onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))} disabled={currentPage >= totalPages - 1} className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-colors font-serif">
                  Siguiente →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {view === 'book' ? (
        <BookView />
      ) : (
        <>
          <header className="bg-white shadow-sm sticky top-0 z-20">
            <div className="max-w-7xl mx-auto px-6 py-4">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">Mi Galería</h1>
              <div className="flex gap-4 border-b border-gray-200">
                <button onClick={() => { setCurrentTab('photos'); setView('main'); }} className={`px-4 py-2 font-medium transition-all ${currentTab === 'photos' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500 hover:text-gray-700'}`}>
                  <div className="flex items-center gap-2"><Image size={18} />Fotos</div>
                </button>
                <button onClick={() => { setCurrentTab('albums'); setView('main'); }} className={`px-4 py-2 font-medium transition-all ${currentTab === 'albums' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500 hover:text-gray-700'}`}>
                  <div className="flex items-center gap-2"><Folder size={18} />Álbumes</div>
                </button>
              </div>
            </div>
          </header>
          <main className="max-w-7xl mx-auto px-6 py-8">
            {view === 'main' && currentTab === 'photos' && <PhotosView />}
            {view === 'main' && currentTab === 'albums' && <AlbumsView />}
            {view === 'album-detail' && <AlbumDetailView />}
          </main>
        </>
      )}
      {showCreateParentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Nuevo Álbum</h2>
              <button onClick={() => setShowCreateParentModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <input type="text" placeholder="Nombre del álbum" value={newAlbumName} onChange={(e) => setNewAlbumName(e.target.value)} className="w-full bg-gray-100 text-gray-800 px-4 py-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <button onClick={createParentAlbum} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors">Crear Álbum</button>
          </div>
        </div>
      )}
      {showCreateSubModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Nuevo Subálbum</h2>
                <p className="text-sm text-gray-500">en {selectedParentForSub?.name}</p>
              </div>
              <button onClick={() => { setShowCreateSubModal(false); setSelectedParentForSub(null); }} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <input type="text" placeholder="Nombre del subálbum" value={newAlbumName} onChange={(e) => setNewAlbumName(e.target.value)} className="w-full bg-gray-100 text-gray-800 px-4 py-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <button onClick={createSubAlbum} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors">Crear Subálbum</button>
          </div>
        </div>
      )}
    </div>
  );
}
