const DB_NAME = "automacaoFiscalDB";

const DB_VERSION = 3;

let db = null;

let dbPromise = null;

// ================= INIT =================

export function initDB() {

    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {

        const request =
            indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {

            console.error("❌ Erro ao abrir DB");

            reject();
        };

        request.onsuccess = (event) => {

            db = event.target.result;

            console.log("✅ IndexedDB conectado");

            resolve(db);
        };

        request.onupgradeneeded = (event) => {

            const db = event.target.result;

            console.log("⚙️ Atualizando estrutura DB...");

            if (!db.objectStoreNames.contains("historicoNotas")) {

                db.createObjectStore(
                    "historicoNotas",
                    {
                        keyPath: "id",
                        autoIncrement: true
                    }
                );
            }
        };
    });

    return dbPromise;
}

// ================= GARANTIA =================

export async function garantirDB() {

    if (!db) {
        await initDB();
    }

    return db;
}

// ================= SAVE =================

export async function salvarHistoricoNotas(lista) {

    const database =
        await garantirDB();

    return new Promise((resolve, reject) => {

        const tx =
            database.transaction(
                "historicoNotas",
                "readwrite"
            );

        const store =
            tx.objectStore("historicoNotas");

        store.clear();

        lista.forEach(item => {

            // 🔥 MIGRAÇÃO SAFE

            if (!item.aliquotas) {

                item.aliquotas = {

                    ir: item.aliquotaIR || 0,
                    csll: item.aliquotaCSLL || 0,
                    cofins: item.aliquotaCOFINS || 0,
                    pis: item.aliquotaPIS || 0,
                    inss: item.aliquotaINSS || 0,
                    iss: item.aliquotaISS || 0
                };
            }

            store.add(item);
        });

        tx.oncomplete = () => {

            console.log(
                "💾 Dados salvos no IndexedDB:",
                lista.length
            );

            resolve();
        };

        tx.onerror = () => {

            console.error(
                "❌ Erro ao salvar no IndexedDB"
            );

            reject();
        };
    });
}

// ================= LOAD =================

export async function carregarHistoricoNotas() {

    const database =
        await garantirDB();

    return new Promise((resolve, reject) => {

        const tx =
            database.transaction(
                "historicoNotas",
                "readonly"
            );

        const store =
            tx.objectStore("historicoNotas");

        const request =
            store.getAll();

        request.onsuccess = () => {

            const dados =
                request.result || [];

            console.log(
                "📥 Dados carregados do IndexedDB:",
                dados.length
            );

            resolve(dados);
        };

        request.onerror = () => {

            console.error(
                "❌ Erro ao carregar IndexedDB"
            );

            reject();
        };
    });
}

// ================= CLEAR =================

export async function limparHistoricoNotas() {

    const database =
        await garantirDB();

    return new Promise((resolve, reject) => {

        const tx =
            database.transaction(
                "historicoNotas",
                "readwrite"
            );

        const store =
            tx.objectStore("historicoNotas");

        store.clear();

        tx.oncomplete = () => resolve();

        tx.onerror = () => reject();
    });
}

// 🔥 INIT SAFE

initDB();