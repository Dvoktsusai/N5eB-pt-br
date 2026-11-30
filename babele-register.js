const ACTIVITY_FIELDS = {
	name: "name",
	condition: "activation.condition",
	chatFlavor: "description.chatFlavor",
	rollName: "roll.name",
	durationSpecial: "duration.special",
	affectsSpecial: "target.affects.special",
	rangeSpecial: "range.special"
};

function translateById(collection, translations, fields) {
	if (!collection || !translations) return collection;
	const apply = (doc, id) => {
		const t = translations[id ?? doc?._id];
		if (!t) return doc;
		for (const [key, path] of Object.entries(fields)) {
			if (t[key] !== undefined && foundry.utils.hasProperty(doc, path)) foundry.utils.setProperty(doc, path, t[key]);
		}
		return doc;
	};
	if (Array.isArray(collection)) return collection.map(doc => apply(doc));
	for (const [id, doc] of Object.entries(collection)) apply(doc, id);
	return collection;
}

Hooks.once("babele.init", (babele) => {
	// 1) Registro principal (pt-BR) PRIMEIRO, sem depender de nada que possa falhar.
	try {
		babele.register({ module: "N5eB-pt-br", lang: "pt-BR", dir: "compendium" });
		console.log("N5eB-pt-br | traduções pt-BR registradas no Babele");
	} catch (err) {
		console.error("N5eB-pt-br | FALHA ao registrar traduções no Babele:", err);
	}

	// 2) Opcional: o Babele só traduz quando o idioma DO CLIENTE é pt-BR (configuração pessoal de cada jogador).
	// Esta opção de mundo força a tradução dos compêndios também para quem usa o Foundry em outro idioma.
	try {
		game.settings.register("N5eB-pt-br", "forcarTraducao", {
			name: "Forçar tradução para todos",
			hint: "Traduz os compêndios do N5eB para todos os jogadores, mesmo que o Foundry deles esteja em inglês ou outro idioma. Requer recarregar.",
			scope: "world",
			config: true,
			type: Boolean,
			default: true,
			requiresReload: true
		});
		const idiomaCliente = game.settings.get("core", "language");
		if (idiomaCliente !== "pt-BR" && game.settings.get("N5eB-pt-br", "forcarTraducao")) {
			babele.register({ module: "N5eB-pt-br", lang: idiomaCliente, dir: "compendium" });
			console.log("N5eB-pt-br | tradução forçada para o idioma do cliente:", idiomaCliente);
		}
	} catch (err) {
		console.error("N5eB-pt-br | falha na opção 'Forçar tradução para todos':", err);
	}
	try {
		babele.registerConverters({
			n5ebActivities: (activities, translations) => translateById(activities, translations, ACTIVITY_FIELDS),
			n5ebAdvancement: (advancement, translations) => translateById(advancement, translations, { title: "title", hint: "hint" })
		});
		babele.registerMapping({
			Item: {
				chat: "system.description.chat",
				condition: "system.activation.condition",
				chakraSpecial: "system.chakra.special",
				materials: "system.materials.value",
				completion: "system.completion",
				activities: { path: "system.activities", converter: "n5ebActivities" },
				advancement: { path: "system.advancement", converter: "n5ebAdvancement" }
			},
			Actor: {
				biographyPublic: "system.details.biography.public"
			},
			JournalEntryPage: {
				tooltip: "system.tooltip"
			}
		});
	} catch ( err ) {
		console.error("N5eB-pt-br | falha ao registrar conversores/mapeamentos extras:", err);
	}
});

Hooks.once("babele.ready", () => console.log("N5eB-pt-br | Babele pronto; compêndios do n5eb traduzidos."));
