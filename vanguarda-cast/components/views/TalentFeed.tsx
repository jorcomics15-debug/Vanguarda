'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { PostComment, FeedPost } from '@/lib/types';
import { 
  Heart, MessageSquare, Share2, Bookmark, Compass, 
  Video, Image as ImageIcon, Send, Star, Hash, Plus, AlertCircle,
  MoreVertical, Edit2, Trash2, CornerDownRight, X, Sparkles, Check
} from 'lucide-react';

export default function TalentFeed() {
  const { 
    activeUser, 
    posts, 
    addFeedPost, 
    editFeedPost, 
    deleteFeedPost, 
    likePost, 
    savePost,
    comments,
    addPostComment,
    editPostComment,
    deletePostComment
  } = useAppStore();

  const [inputText, setInputText] = useState('');
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  const [selectedFileType, setSelectedFileType] = useState<'video' | 'image' | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Expanded states for posts and comments
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<FeedPost | null>(null);
  const [editText, setEditText] = useState('');
  const [postMenuOpenId, setPostMenuOpenId] = useState<string | null>(null);

  // New comment input states
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [replyInputs, setReplyInputs] = useState<{ [commentId: string]: string }>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);

  // Editing comment states
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState('');

  // Share overlay toast states
  const [shareToastMessage, setShareToastMessage] = useState<string | null>(null);

  // Follow suggestions list
  const [followedIds, setFollowedIds] = useState<string[]>([]);
  const suggestions = [
    { id: 's_1', name: 'Marta C.', role: 'Atriz', avatar: null },
    { id: 's_2', name: 'Carlos M.', role: 'Ator', avatar: null },
    { id: 's_3', name: 'Luís Baptista', role: 'Apresentador', avatar: null }
  ];

  if (!activeUser) return null;

  // Real Upload function
  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setSelectedFileUrl(data.url);
        setSelectedFileType(data.mediaType);
      } else {
        setUploadError(data.error || 'Erro ao carregar o ficheiro.');
      }
    } catch (err) {
      setUploadError('Erro na ligação ao servidor ao carregar ficheiro.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
    // Reset file value to allow choosing same file later
    e.target.value = '';
  };

  const handleRemoveAttachedFile = async () => {
    if (selectedFileUrl) {
      await fetch('/api/delete-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: selectedFileUrl })
      }).catch(err => console.error('Error physically deleting file:', err));
    }
    setSelectedFileUrl(null);
    setSelectedFileType(null);
    setUploadError(null);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFileUrl) return;

    addFeedPost(inputText.trim(), selectedFileUrl, selectedFileType);
    setInputText('');
    setSelectedFileUrl(null);
    setSelectedFileType(null);
    setUploadError(null);
  };

  const handleToggleFollow = (id: string) => {
    if (followedIds.includes(id)) {
      setFollowedIds(followedIds.filter(x => x !== id));
    } else {
      setFollowedIds([...followedIds, id]);
    }
  };

  const handleEditPostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPost && editText.trim()) {
      editFeedPost(editingPost.id, editText.trim());
      setEditingPost(null);
    }
  };

  const handleDeletePostSubmit = (postId: string) => {
    if (confirm('Tem a certeza que deseja eliminar esta publicação?')) {
      deleteFeedPost(postId);
      setPostMenuOpenId(null);
    }
  };

  const handleAddCommentSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = commentInputs[postId] || '';
    if (!text.trim()) return;

    addPostComment(postId, text.trim(), null);
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };

  const handleAddReplySubmit = (e: React.FormEvent, postId: string, parentCommentId: string) => {
    e.preventDefault();
    const text = replyInputs[parentCommentId] || '';
    if (!text.trim()) return;

    addPostComment(postId, text.trim(), parentCommentId);
    setReplyInputs(prev => ({ ...prev, [parentCommentId]: '' }));
    setActiveReplyId(null);
  };

  const handleSaveCommentEdit = (commentId: string) => {
    if (!editCommentText.trim()) return;
    editPostComment(commentId, editCommentText.trim());
    setEditingCommentId(null);
  };

  const handleDeleteCommentSubmit = (commentId: string) => {
    if (confirm('Deseja eliminar este comentário?')) {
      deletePostComment(commentId);
    }
  };

  const handleShareClick = (post: FeedPost) => {
    // Simulate share increment and toast confirmation
    setShareToastMessage(`Publicação de ${post.authorName} partilhada com sucesso!`);
    setTimeout(() => {
      setShareToastMessage(null);
    }, 3000);
  };

  const trends = [
    { tag: '#CinemaAngolano', count: '1.2k posts' },
    { tag: '#NovosTalentos', count: '942 posts' },
    { tag: '#Casting', count: '850 posts' },
    { tag: '#Bastidores', count: '512 posts' },
    { tag: '#AudiçãoOnline', count: '344 posts' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto" id="feed-workspace">
      
      {/* Toast Notification Container */}
      {shareToastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-stone-900 border border-stone-850 text-white py-3 px-6 rounded-2xl shadow-2xl flex items-center gap-3 z-50 animate-fade-in font-display font-bold text-xs tracking-wide">
          <div className="w-5 h-5 rounded-full bg-gold-500 text-stone-950 flex items-center justify-center">
            <Check className="w-3 h-3 stroke-[3]" />
          </div>
          <span>{shareToastMessage}</span>
        </div>
      )}

      {/* Middle/Left Column: Publishing and posts feed */}
      <section className="lg:col-span-2 space-y-6">
        
        {/* Post Publisher Card */}
        <div 
          className={`bg-white border rounded-2xl p-5 shadow-sm space-y-4 transition-all duration-250 relative ${
            isDragging 
              ? 'border-amber-400 border-dashed bg-amber-50/20 shadow-md scale-[1.01]' 
              : 'border-stone-200/80'
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => {
            setIsDragging(false);
          }}
          onDrop={async (e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) {
              await uploadFile(file);
            }
          }}
        >
          {isDragging && (
            <div className="absolute inset-0 bg-amber-500/5 rounded-2xl flex items-center justify-center pointer-events-none z-10 animate-pulse">
              <span className="font-display font-bold text-xs text-amber-700 tracking-wider uppercase">Largue o ficheiro aqui para carregar</span>
            </div>
          )}

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-500 uppercase text-xs shrink-0 overflow-hidden">
              {activeUser.avatar ? (
                <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
              ) : (
                activeUser.name.slice(0, 2)
              )}
            </div>
            
            <form onSubmit={handlePublish} className="flex-1 space-y-3">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="O que está a acontecer nos seus bastidores artísticos? Escreva ou arraste um ficheiro aqui..."
                rows={2}
                className="w-full bg-stone-50/50 border border-stone-200/60 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/30 placeholder-stone-400 font-medium resize-none"
              />

              {/* Hidden file input */}
              <input 
                type="file"
                id="feed-file-input"
                className="hidden"
                accept="image/png, image/jpeg, image/jpg, image/webp, video/mp4, video/webm, video/ogg"
                onChange={handleFileChange}
              />

              {/* Uploading loading spinner */}
              {isUploading && (
                <div className="py-2 px-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center gap-3 text-xs font-bold text-stone-600 animate-pulse">
                  <div className="w-4 h-4 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
                  <span>A carregar ficheiro para os servidores...</span>
                </div>
              )}

              {/* Upload error flag */}
              {uploadError && (
                <div className="py-2 px-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-xs font-bold text-red-800">
                  <span>{uploadError}</span>
                  <button type="button" onClick={() => setUploadError(null)} className="hover:underline text-[10px]">Fechar</button>
                </div>
              )}

              {/* Selected media preview and path */}
              {selectedFileUrl && (
                <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-50 p-2 space-y-2 relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-500 font-bold truncate max-w-[80%]">Ficheiro anexado com sucesso</span>
                    <button 
                      type="button" 
                      onClick={handleRemoveAttachedFile} 
                      className="text-xs font-black text-red-600 hover:underline flex items-center gap-1 bg-white border border-stone-200 shadow-sm px-2 py-0.5 rounded-lg"
                    >
                      <X className="w-3 h-3" />
                      <span>Remover</span>
                    </button>
                  </div>
                  {selectedFileType === 'image' ? (
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-stone-100 max-h-[160px] flex items-center justify-center">
                      <img src={selectedFileUrl} alt="Preview" className="h-full w-full object-contain" />
                    </div>
                  ) : (
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-stone-950 max-h-[160px] flex items-center justify-center">
                      <video src={selectedFileUrl} controls className="h-full w-full object-contain" />
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                <div className="flex gap-1.5 text-stone-500">
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('feed-file-input') as HTMLInputElement;
                      if (input) {
                        input.accept = 'image/png, image/jpeg, image/jpg, image/webp';
                        input.click();
                      }
                    }}
                    className="p-2 hover:bg-stone-50 rounded-xl transition flex items-center gap-1.5 text-xs font-bold text-stone-600"
                    title="Anexar Foto"
                  >
                    <ImageIcon className="w-4 h-4 text-stone-400" />
                    <span>Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('feed-file-input') as HTMLInputElement;
                      if (input) {
                        input.accept = 'video/mp4, video/webm, video/ogg';
                        input.click();
                      }
                    }}
                    className="p-2 hover:bg-stone-50 rounded-xl transition flex items-center gap-1.5 text-xs font-bold text-stone-600"
                    title="Anexar Vídeo"
                  >
                    <Video className="w-4 h-4 text-stone-400" />
                    <span>Vídeo</span>
                  </button>
                </div>

                <button
                  type="submit"
                  className="py-2 px-4 bg-stone-900 hover:bg-stone-800 text-white font-display text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Publicar
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Posts feed lists */}
        {posts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-sm">
            <Compass className="w-12 h-12 text-stone-300" />
            <div>
              <h4 className="font-display font-bold text-sm text-stone-800">O Feed está limpo</h4>
              <p className="text-xs text-stone-500 max-w-sm mt-1">
                Ainda não existem publicações de bastidores. Seja o primeiro a partilhar o que está a acontecer no seu novo projeto de gravação ou ensaio!
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {posts.map((post) => {
              const isLiked = post.likedByMe;
              const isSaved = post.savedByMe;
              const isMyPost = post.authorId === activeUser.id;
              const postComments = comments.filter(c => c.postId === post.id);

              return (
                <div key={post.id} className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4 relative">
                  
                  {/* Post Header Card */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-stone-200 flex items-center justify-center font-bold text-stone-600 text-xs uppercase overflow-hidden shrink-0">
                        {post.authorAvatar ? (
                          <img src={post.authorAvatar} alt={post.authorName} className="w-full h-full object-cover" />
                        ) : (
                          post.authorName.slice(0, 2)
                        )}
                      </div>
                      <div>
                        <h4 className="font-sans font-bold text-sm text-stone-900">{post.authorName}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-stone-400 font-bold">
                          <span>{post.authorCategory}</span>
                          <span>•</span>
                          <span>{post.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    {/* Post Control Actions */}
                    {isMyPost && (
                      <div className="relative">
                        <button 
                          onClick={() => setPostMenuOpenId(postMenuOpenId === post.id ? null : post.id)}
                          className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded-lg transition"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {postMenuOpenId === post.id && (
                          <div className="absolute right-0 mt-1 w-40 bg-white border border-stone-200/80 rounded-xl shadow-lg py-1.5 z-20 font-sans text-xs font-semibold text-stone-700">
                            <button
                              onClick={() => {
                                setEditingPost(post);
                                setEditText(post.text);
                                setPostMenuOpenId(null);
                              }}
                              className="w-full text-left px-3 py-2 hover:bg-stone-50 flex items-center gap-2"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-stone-400" />
                              Editar publicação
                            </button>
                            <button
                              onClick={() => handleDeletePostSubmit(post.id)}
                              className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-600 flex items-center gap-2 border-t border-stone-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Eliminar publicação
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Inline edit view */}
                  {editingPost?.id === post.id ? (
                    <form onSubmit={handleEditPostSubmit} className="space-y-3 bg-stone-50 p-4 rounded-xl border border-stone-200/60">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-gold-500"
                        rows={3}
                        required
                      />
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setEditingPost(null)}
                          className="px-3 py-1.5 bg-stone-200 hover:bg-stone-350 text-stone-700 font-bold text-xs rounded-lg transition"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-gold-500 hover:bg-gold-600 text-stone-950 font-black text-xs uppercase tracking-wider rounded-lg transition shadow"
                        >
                          Salvar
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Post Text Description */
                    <p className="text-sm font-medium text-stone-700 leading-relaxed font-sans whitespace-pre-wrap">
                      {post.text}
                    </p>
                  )}

                  {/* Post Media Preview box */}
                  {post.mediaUrl && (
                    <div className="rounded-xl overflow-hidden bg-stone-950 aspect-video relative flex items-center justify-center border border-stone-200/40 select-none">
                      <img 
                        src={post.mediaUrl} 
                        alt="Media bastidores" 
                        className="w-full h-full object-cover opacity-80" 
                      />
                      {post.mediaType === 'video' && (
                        <div className="absolute w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center border border-white/25 hover:scale-105 transition cursor-pointer z-10">
                          <Video className="w-5 h-5 fill-white text-white" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Post Footer Actions panel */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-stone-400 font-sans text-xs font-semibold">
                    <div className="flex gap-5">
                      {/* Like */}
                      <button
                        onClick={() => likePost(post.id)}
                        className={`flex items-center gap-1.5 transition ${
                          isLiked ? 'text-red-500' : 'hover:text-stone-700'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 stroke-red-500' : ''}`} />
                        <span>{post.likesCount}</span>
                      </button>

                      {/* Comments Drawer Toggle */}
                      <button 
                        onClick={() => setActiveCommentsPostId(activeCommentsPostId === post.id ? null : post.id)}
                        className={`flex items-center gap-1.5 transition ${
                          activeCommentsPostId === post.id ? 'text-stone-900 font-bold' : 'hover:text-stone-700'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>{post.commentsCount}</span>
                      </button>

                      {/* Share */}
                      <button 
                        onClick={() => handleShareClick(post)}
                        className="flex items-center gap-1.5 hover:text-stone-700 transition"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>{post.sharesCount}</span>
                      </button>
                    </div>

                    {/* Save bookmark */}
                    <button
                      onClick={() => savePost(post.id)}
                      className={`transition ${isSaved ? 'text-amber-500' : 'hover:text-stone-700'}`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-500 stroke-amber-500' : ''}`} />
                    </button>
                  </div>

                  {/* COMMENTS DRAWER / SECTION */}
                  {activeCommentsPostId === post.id && (
                    <div className="mt-4 pt-4 border-t border-stone-100 space-y-4 animate-fade-in">
                      
                      {/* Add comment box */}
                      <form 
                        onSubmit={(e) => handleAddCommentSubmit(e, post.id)}
                        className="flex gap-2 items-center"
                      >
                        <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-stone-500 uppercase">
                          {activeUser.avatar ? (
                            <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
                          ) : (
                            activeUser.name.slice(0, 2)
                          )}
                        </div>
                        <input
                          type="text"
                          value={commentInputs[post.id] || ''}
                          onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                          placeholder="Adicione um comentário..."
                          className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-stone-400 focus:bg-white"
                          required
                        />
                        <button
                          type="submit"
                          className="p-2 bg-stone-950 text-white rounded-xl hover:bg-stone-850 transition"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>

                      {/* Comments Tree list */}
                      {postComments.length === 0 ? (
                        <p className="text-[11px] text-stone-400 font-semibold italic text-center py-2">
                          Seja o primeiro a comentar esta publicação.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {postComments
                            .filter(c => !c.parentId) // Main/top-level comments only
                            .map((comment) => {
                              const repliesList = postComments.filter(r => r.parentId === comment.id);
                              const isCommentAuthor = comment.authorId === activeUser.id;

                              return (
                                <div key={comment.id} className="space-y-3">
                                  
                                  {/* Main comment container */}
                                  <div className="p-3 bg-stone-50/75 rounded-xl border border-stone-150 relative">
                                    <div className="flex justify-between items-start">
                                      <div className="flex gap-2.5 items-start">
                                        <div className="w-7 h-7 rounded-full bg-stone-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-[10px] text-stone-500 uppercase">
                                          {comment.authorAvatar ? (
                                            <img src={comment.authorAvatar} alt={comment.authorName} className="w-full h-full object-cover" />
                                          ) : (
                                            comment.authorName.slice(0, 2)
                                          )}
                                        </div>
                                        <div className="min-w-0">
                                          <h5 className="text-xs font-bold text-stone-900">{comment.authorName}</h5>
                                          <span className="text-[9px] text-stone-400 font-bold uppercase tracking-wider block">
                                            {comment.createdAt.includes('T') ? new Date(comment.createdAt).toLocaleDateString() : 'Agora mesmo'}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Comment controls */}
                                      {isCommentAuthor && (
                                        <div className="flex gap-1.5">
                                          <button
                                            onClick={() => {
                                              setEditingCommentId(comment.id);
                                              setEditCommentText(comment.text);
                                            }}
                                            className="text-stone-400 hover:text-stone-700 p-0.5"
                                            title="Editar comentário"
                                          >
                                            <Edit2 className="w-3 h-3" />
                                          </button>
                                          <button
                                            onClick={() => handleDeleteCommentSubmit(comment.id)}
                                            className="text-stone-400 hover:text-red-600 p-0.5"
                                            title="Eliminar comentário"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                      )}
                                    </div>

                                    {/* Text display / editing box */}
                                    {editingCommentId === comment.id ? (
                                      <div className="mt-2 flex gap-1.5">
                                        <input
                                          type="text"
                                          value={editCommentText}
                                          onChange={(e) => setEditCommentText(e.target.value)}
                                          className="flex-1 px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                                          required
                                        />
                                        <button
                                          onClick={() => handleSaveCommentEdit(comment.id)}
                                          className="px-2.5 bg-stone-900 text-white rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-stone-850"
                                        >
                                          Salvar
                                        </button>
                                        <button
                                          onClick={() => setEditingCommentId(null)}
                                          className="p-1.5 bg-stone-100 hover:bg-stone-200 rounded-lg"
                                        >
                                          <X className="w-3.5 h-3.5 text-stone-500" />
                                        </button>
                                      </div>
                                    ) : (
                                      <p className="text-xs font-medium text-stone-700 mt-2 whitespace-pre-wrap leading-relaxed pl-9">
                                        {comment.text}
                                      </p>
                                    )}

                                    {/* Comment reply action footer */}
                                    <div className="pl-9 mt-2 flex justify-start">
                                      <button
                                        onClick={() => setActiveReplyId(activeReplyId === comment.id ? null : comment.id)}
                                        className="text-[10px] text-stone-400 font-bold hover:text-stone-700 flex items-center gap-1 uppercase tracking-wider"
                                      >
                                        <CornerDownRight className="w-3 h-3" />
                                        Responder
                                      </button>
                                    </div>
                                  </div>

                                  {/* Inline reply composer */}
                                  {activeReplyId === comment.id && (
                                    <form 
                                      onSubmit={(e) => handleAddReplySubmit(e, post.id, comment.id)}
                                      className="pl-9 flex gap-2 items-center animate-fade-in"
                                    >
                                      <input
                                        type="text"
                                        value={replyInputs[comment.id] || ''}
                                        onChange={(e) => setReplyInputs({ ...replyInputs, [comment.id]: e.target.value })}
                                        placeholder={`Responder a ${comment.authorName}...`}
                                        className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-stone-400 focus:bg-white"
                                        required
                                      />
                                      <button
                                        type="submit"
                                        className="p-2 bg-stone-950 text-white rounded-xl hover:bg-stone-850 transition shrink-0"
                                      >
                                        <Send className="w-3 h-3" />
                                      </button>
                                    </form>
                                  )}

                                  {/* Nested replies tree list */}
                                  {repliesList.length > 0 && (
                                    <div className="pl-9 space-y-2.5 border-l-2 border-stone-100 ml-3.5">
                                      {repliesList.map((reply) => {
                                        const isReplyAuthor = reply.authorId === activeUser.id;
                                        return (
                                          <div key={reply.id} className="p-3 bg-stone-50/55 border border-stone-150 rounded-xl">
                                            <div className="flex justify-between items-start">
                                              <div className="flex gap-2 items-start">
                                                <div className="w-6 h-6 rounded-full bg-stone-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-[9px] text-stone-500 uppercase">
                                                  {reply.authorAvatar ? (
                                                    <img src={reply.authorAvatar} alt={reply.authorName} className="w-full h-full object-cover" />
                                                  ) : (
                                                    reply.authorName.slice(0, 2)
                                                  )}
                                                </div>
                                                <div className="min-w-0">
                                                  <h5 className="text-[11px] font-bold text-stone-900">{reply.authorName}</h5>
                                                  <span className="text-[8px] text-stone-400 font-bold uppercase block">
                                                    {reply.createdAt.includes('T') ? new Date(reply.createdAt).toLocaleDateString() : 'Agora mesmo'}
                                                  </span>
                                                </div>
                                              </div>

                                              {/* Reply controls */}
                                              {isReplyAuthor && (
                                                <div className="flex gap-1.5">
                                                  <button
                                                    onClick={() => {
                                                      setEditingCommentId(reply.id);
                                                      setEditCommentText(reply.text);
                                                    }}
                                                    className="text-stone-400 hover:text-stone-700 p-0.5"
                                                    title="Editar resposta"
                                                  >
                                                    <Edit2 className="w-2.5 h-2.5" />
                                                  </button>
                                                  <button
                                                    onClick={() => handleDeleteCommentSubmit(reply.id)}
                                                    className="text-stone-400 hover:text-red-600 p-0.5"
                                                    title="Eliminar resposta"
                                                  >
                                                    <Trash2 className="w-2.5 h-2.5" />
                                                  </button>
                                                </div>
                                              )}
                                            </div>

                                            {/* Reply Content text/edit */}
                                            {editingCommentId === reply.id ? (
                                              <div className="mt-1.5 flex gap-1.5">
                                                <input
                                                  type="text"
                                                  value={editCommentText}
                                                  onChange={(e) => setEditCommentText(e.target.value)}
                                                  className="flex-1 px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                                                  required
                                                />
                                                <button
                                                  onClick={() => handleSaveCommentEdit(reply.id)}
                                                  className="px-2 bg-stone-900 text-white rounded-lg text-[9px] font-black uppercase tracking-wider hover:bg-stone-850"
                                                >
                                                  Salvar
                                                </button>
                                                <button
                                                  onClick={() => setEditingCommentId(null)}
                                                  className="p-1 bg-stone-100 hover:bg-stone-200 rounded-lg"
                                                >
                                                  <X className="w-3 h-3 text-stone-500" />
                                                </button>
                                              </div>
                                            ) : (
                                              <p className="text-xs font-medium text-stone-700 mt-1.5 pl-8 whitespace-pre-wrap leading-relaxed">
                                                {reply.text}
                                              </p>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}

                                </div>
                              );
                            })}
                        </div>
                      )}

                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Right Column: Suggestions & Trends sidebars */}
      <section className="space-y-6">
        
        {/* Suggestions list */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-display font-black text-stone-900 text-sm pb-2 border-b border-stone-100 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-gold-500" />
            Sugestões para si
          </h3>
          <div className="space-y-3.5">
            {suggestions.map((item) => {
              const isFollowing = followedIds.includes(item.id);
              return (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-500 text-xs shrink-0 uppercase">
                      {item.name.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900">{item.name}</p>
                      <p className="text-[10px] text-stone-400 font-bold">{item.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggleFollow(item.id)}
                    className={`py-1.5 px-3 rounded-lg text-[10px] font-bold tracking-wider transition uppercase ${
                      isFollowing
                        ? 'bg-stone-100 border border-stone-200 text-stone-500 hover:bg-stone-200/30'
                        : 'bg-stone-950 text-white hover:bg-stone-880'
                    }`}
                  >
                    {isFollowing ? 'A seguir' : 'Seguir'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Trends list */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-display font-black text-stone-900 text-sm pb-2 border-b border-stone-100 flex items-center gap-1.5">
            <Hash className="w-4 h-4 text-gold-500" />
            Tendências
          </h3>
          <div className="space-y-3.5">
            {trends.map((trend, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <Hash className="w-4 h-4 text-stone-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-stone-900 truncate hover:underline cursor-pointer">{trend.tag}</p>
                  <p className="text-[10px] text-stone-400 font-bold">{trend.count}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

    </div>
  );
}
