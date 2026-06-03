panel.plugin("my/collapse", {
    sections: {
        collapse: {
            // Prevent spread attrs from the blueprint data binding to the root element.
            inheritAttrs: false,

            props: {
                // The page's full content object — passed from the panel view.
                content: Object,
            },

            data() {
                return {
                    fields: {},
                    label: "",
                    collapsed: false,
                    isOpen: true,
                    isLoading: true,
                    issue: null,
                };
            },

            watch: {
                // Re-fetch when the panel view refreshes (e.g. after save).
                timestamp() {
                    this.fetch();
                },
            },

            mounted() {
                this.fetch();
            },

            methods: {
                storageKey() {
                    return "kirby$collapse/" + this.parent + "/" + this.name;
                },

                async fetch() {
                    try {
                        const response = await this.load();

                        this.label = response.label;
                        this.collapsed = response.collapsed;
                        this.fields = response.fields;

                        // Wire up the API endpoints each field needs to save its value.
                        for (const key in this.fields) {
                            this.fields[key].endpoints = {
                                field: this.parent + "/fields/" + key,
                                section: this.parent + "/sections/" + this.name,
                                model: this.parent,
                            };
                        }

                        // Stored state takes priority; blueprint default is the fallback.
                        const stored = localStorage.getItem(this.storageKey());
                        if (stored !== null) {
                            this.isOpen = stored === "1";
                        } else {
                            this.isOpen = !this.collapsed;
                        }
                    } catch (error) {
                        this.issue = error;
                    } finally {
                        this.isLoading = false;
                    }
                },

                toggle() {
                    this.isOpen = !this.isOpen;
                    localStorage.setItem(this.storageKey(), this.isOpen ? "1" : "0");
                },
            },

            template: `
                <div v-if="!isLoading" class="k-section k-collapse-section">
                    <k-box v-if="issue" :text="issue.message" theme="negative" />
                    <template v-else>
                        <button
                            class="k-collapse-toggle"
                            type="button"
                            @click="toggle"
                        >
                            {{ label }}
                            <svg class="k-collapse-icon" :data-open="isOpen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.1717 12.0007L8.22192 7.05093L9.63614 5.63672L16.0001 12.0007L9.63614 18.3646L8.22192 16.9504L13.1717 12.0007Z"></path></svg>
                        </button>
                        <div v-if="isOpen">
                            <k-form
                                :fields="fields"
                                :validate="true"
                                :value="content"
                                :disabled="lock && lock.state === 'lock'"
                                @input="$emit('input', $event)"
                                @submit="$emit('submit', $event)"
                            />
                        </div>
                    </template>
                </div>
            `,
        },
    },
});
