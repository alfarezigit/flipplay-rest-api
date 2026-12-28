import{i as O,a as F,p as K,b as N,c as w,r as x,A as z}from"./theme-BZXS-Mpb.js";import{e as n,r as A,f as E,w as H}from"./cover-DV4vglHe.js";O();F();if(K()){let B=function(){const e=document.createElement("div");return e.className="studio-overlay",e.hidden=!0,e.setAttribute("role","status"),e.setAttribute("aria-live","polite"),e.innerHTML=`
      <div class="studio-loading-card">
        <span class="spinner" aria-hidden="true"></span>
        <h3 data-loading-title>Memproses...</h3>
        <p data-loading-subtitle>Mohon tunggu sebentar...</p>
        <div class="loading-progress" aria-hidden="true">
          <div class="loading-progress-bar" data-loading-bar></div>
        </div>
      </div>
    `,document.body.appendChild(e),e},U=function(e,o){P.textContent=e,b.style.width="0%",v.hidden=!1;const a=Date.now();return new Promise(t=>{const r=()=>{const s=Date.now()-a,l=Math.min(100,s/o*100),d=Math.max(0,Math.ceil((o-s)/1e3));b.style.width=`${l}%`,I.textContent=d>0?`Menyimpan data ke server (${d} detik)...`:"Menyelesaikan..."};r();const c=window.setInterval(r,200);window.setTimeout(()=>{window.clearInterval(c),b.style.width="100%",t()},o)})},D=function(){v.hidden=!0,b.style.width="0%"},M=function({title:e,message:o,confirmText:a="Ya, Hapus",cancelText:t="Batal",showCancel:r=!0,confirmVariant:c="button-danger"}){return new Promise(s=>{const l=document.createElement("div");l.className="modal-backdrop",l.innerHTML=`
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <h3 id="modal-title">${n(e)}</h3>
          <p>${n(o)}</p>
          <div class="modal-actions">
            ${r?`<button class="button button-outline" type="button" data-modal-cancel>${n(t)}</button>`:""}
            <button class="button ${c}" type="button" data-modal-confirm>${n(a)}</button>
          </div>
        </div>
      `;const d=u=>{window.removeEventListener("keydown",S),l.remove(),s(u)},S=u=>{u.key==="Escape"&&d(!1)};l.addEventListener("click",u=>{u.target===l&&d(!1),u.target.closest("[data-modal-cancel]")&&d(!1),u.target.closest("[data-modal-confirm]")&&d(!0)}),window.addEventListener("keydown",S),document.body.appendChild(l),l.querySelector("[data-modal-confirm]")?.focus()})},k=function(e){document.querySelectorAll("[data-error-for]").forEach(o=>{o.textContent=""}),Object.entries(e||{}).forEach(([o,a])=>{const t=[...document.querySelectorAll("[data-error-for]")].find(r=>r.dataset.errorFor===o);t&&(t.textContent=Array.isArray(a)?a[0]:String(a))})},_=function(e){e instanceof z&&e.status===422&&k(e.errors),y.textContent=e.message||"Terjadi kesalahan."},j=function(){if(!f.length){m.innerHTML='<div class="state-card"><h2>Belum ada konten</h2><p>Gunakan formulir untuk menambahkan konten pertama Anda.</p></div>';return}m.innerHTML=f.map((e,o)=>{const a=A(e.file_url)||E(e);return`<article class="creator-card">
        <div class="creator-cover">${`<img data-cover-index="${o}" src="${n(a)}" alt="Sampul ${n(e.title)}" loading="lazy">`}</div>
        <div class="creator-card-copy"><div class="content-tags"><span>${n(e.type)}</span><span>${n(e.release_year)}</span></div>
          <h3>${n(e.title)}</h3><p>${n(e.genre)}</p><p class="description">${n(e.description||"Tidak ada deskripsi.")}</p>
          <div class="card-actions"><button class="button button-outline" type="button" data-edit="${n(e.id)}">Edit</button><button class="button button-danger" type="button" data-delete="${n(e.id)}">Hapus</button></div>
        </div>
      </article>`}).join(""),H(m,f)},L=function(){i.reset(),i.elements.id.value="",i.elements.file.required=!0,$.hidden=!0,p.textContent="Tambah Konten",k({}),y.textContent=""};const i=document.querySelector("#content-form"),m=document.querySelector("#creator-content-list"),y=document.querySelector("#form-feedback"),p=i.querySelector('[type="submit"]'),$=document.querySelector("#cancel-edit"),g=document.querySelector("#user-collections-list"),h=document.querySelector("#user-collections-count"),C=i.elements.file,q=3e3;let f=[];N();const v=B(),P=v.querySelector("[data-loading-title]"),I=v.querySelector("[data-loading-subtitle]"),b=v.querySelector("[data-loading-bar]");async function T(){m.innerHTML='<div class="state-card" role="status">Memuat konten...</div>';try{const e=x(await w("/creator/media"));f=Array.isArray(e)?e:[],j()}catch(e){m.innerHTML=`<div class="state-card error-message">${n(e.message||"Gagal memuat konten.")}</div>`}}i.addEventListener("submit",async e=>{if(e.preventDefault(),k({}),y.textContent="",!i.reportValidity())return;const o=C.files[0];if(o&&o.size>2*1024*1024){k({file:["Ukuran cover maksimal 2 MB."]});return}const a=i.elements.id.value,t=new FormData(i);t.delete("id"),C.files.length||t.delete("file"),a&&t.set("_method","PATCH"),p.disabled=!0,p.textContent=a?"Menyimpan...":"Mengunggah...";const r=a?"Menyimpan Perubahan...":"Mengunggah Konten...";try{await Promise.all([w(a?`/creator/media/${encodeURIComponent(a)}`:"/creator/media",{method:"POST",body:t}),U(r,q)]),L(),await T()}catch(c){_(c)}finally{D(),p.disabled=!1,p.textContent=i.elements.id.value?"Simpan Perubahan":"Tambah Konten"}}),m.addEventListener("click",async e=>{const o=e.target.closest("[data-edit]"),a=e.target.closest("[data-delete]");if(o){const t=f.find(r=>String(r.id)===o.dataset.edit);if(!t)return;i.elements.id.value=t.id,i.elements.title.value=t.title||"",i.elements.type.value=t.type||"",i.elements.genre.value=t.genre||"",i.elements.release_year.value=t.release_year||"",i.elements.description.value=t.description||"",C.required=!1,$.hidden=!1,p.textContent="Simpan Perubahan",y.textContent="Pilih cover baru jika ingin mengganti cover yang saat ini digunakan.",i.scrollIntoView({behavior:"smooth",block:"start"})}if(a){const t=f.find(s=>String(s.id)===a.dataset.delete),r=t?.title?`"${t.title}"`:"konten ini";if(!await M({title:"Hapus Konten?",message:`Yakin ingin menghapus ${r}? Tindakan ini tidak dapat dibatalkan.`,confirmText:"Ya, Hapus",cancelText:"Batal"}))return;a.disabled=!0;try{await w(`/creator/media/${encodeURIComponent(a.dataset.delete)}`,{method:"DELETE"}),await T()}catch(s){await M({title:"Gagal Menghapus",message:s.message||"Gagal menghapus konten.",confirmText:"Tutup",showCancel:!1,confirmVariant:"button-primary"}),a.disabled=!1}}}),$.addEventListener("click",L),T();async function G(){if(g){g.innerHTML='<div class="state-card loading" role="status"><span class="spinner" aria-hidden="true"></span>Memuat koleksi user...</div>';try{const e=x(await w("/users")),o=(Array.isArray(e)?e:[]).filter(t=>t.role==="user");if(h&&(h.textContent=`${o.length} user`),!o.length){g.innerHTML='<div class="state-card"><h2>Belum ada user</h2><p>Belum ada akun user yang terdaftar.</p></div>';return}const a=[];g.innerHTML=o.map(t=>{const r=Array.isArray(t.collection)?t.collection:[],c=r.length?`<div class="user-collection-items">${r.map(s=>{const l=a.length;a.push(s);const d=A(s.file_url)||E(s);return`<div class="user-collection-item">
                <img data-cover-index="${l}" src="${n(d)}" alt="Sampul ${n(s.title)}" loading="lazy">
                <div class="user-collection-item-copy">
                  <strong>${n(s.title||"Tanpa judul")}</strong>
                  <span>${n(s.type||"Media")} · ${n(s.release_year||"-")}</span>
                </div>
              </div>`}).join("")}</div>`:'<p class="user-collection-empty">Belum ada media yang disimpan oleh pengguna ini.</p>';return`<article class="user-collection-group">
          <div class="user-collection-header">
            <div>
              <h3>${n(t.name||"User")}</h3>
              <p class="user-collection-meta">${n(t.email||"")}</p>
            </div>
            <span class="results-count">${r.length} tersimpan</span>
          </div>
          ${c}
        </article>`}).join(""),H(g,a)}catch(e){h&&(h.textContent="Gagal memuat"),g.innerHTML=`<div class="state-card error-message">${n(e.message||"Gagal memuat koleksi user.")}</div>`}}}G()}
