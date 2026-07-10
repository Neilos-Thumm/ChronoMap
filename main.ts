import { Plugin, ItemView, WorkspaceLeaf, TFile } from 'obsidian';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const VIEW_TYPE_CHRONOPATH = "chronopath-view";

interface MapNode {
    file: TFile;
    lat: number;
    lng: number;
    date: number;
    color: string;
}

export default class ChronoPathPlugin extends Plugin {
    async onload() {
        this.registerView(
            VIEW_TYPE_CHRONOPATH,
            (leaf) => new ChronoPathView(leaf)
        );

        this.addRibbonIcon('map-pin', 'Open Timeline Map', () => {
            this.activateView();
        });
    }

    async activateView() {
        const { workspace } = this.app;
        let leaf: WorkspaceLeaf | null = null;
        const leaves = workspace.getLeavesOfType(VIEW_TYPE_CHRONOPATH);

        if (leaves.length > 0) {
            leaf = leaves[0];
            workspace.revealLeaf(leaf);
        } else {
            leaf = workspace.getRightLeaf(false);
            if (leaf) {
                await leaf.setViewState({ type: VIEW_TYPE_CHRONOPATH, active: true });
                workspace.revealLeaf(leaf);
            }
        }
    }
}

class ChronoPathView extends ItemView {
    map: L.Map | undefined;

    constructor(leaf: WorkspaceLeaf) {
        super(leaf);
    }

    getViewType() { return VIEW_TYPE_CHRONOPATH; }
    getDisplayText() { return "Timeline Map"; }

    async onOpen() {
        const container = this.containerEl.children[1];
        container.empty();
        
        // Create a wrapper to ensure isolation
        const wrapper = container.createDiv({ style: "height: 100%; width: 100%; display: flex;" });
        const mapDiv = wrapper.createDiv({ cls: "chronopath-map" });

        // Wait for Obsidian layout to settle before initializing map
        this.app.workspace.onLayoutReady(() => {
             // Slight delay to allow DOM to paint
            setTimeout(() => {
                this.initMap(mapDiv);
            }, 100);
        });
    }

    initMap(mapDiv: HTMLElement) {
        // Prevent double initialization
        if (this.map) { this.map.remove(); }

        this.map = L.map(mapDiv).setView([20, 0], 2);

        // Standard OSM Layer (Reliable)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap',
            maxZoom: 18,
            minZoom: 2,
            noWrap: true // Prevents seeing multiple "Worlds" at low zoom
        }).addTo(this.map);

        this.renderTimeline();
        
        // The Magic Fix: Tell Leaflet "You changed size" after rendering
        setTimeout(() => { this.map?.invalidateSize(); }, 200);
    }

    async renderTimeline() {
        if (!this.map) return;
        const files = this.app.vault.getMarkdownFiles();
        const nodes: MapNode[] = [];

        for (const file of files) {
            const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
            if (!fm) continue;

            let lat, lng;
            const coords = fm.coordinates || fm.location;

            if (coords) {
                if (Array.isArray(coords) && coords.length === 2) {
                    [lat, lng] = coords;
                } else if (typeof coords === 'string') {
                    const parts = coords.split(',').map(s => parseFloat(s.trim()));
                    if (parts.length === 2) [lat, lng] = parts;
                }
            }

            const dateVal = fm.date ? new Date(fm.date).getTime() : NaN;

            if (lat !== undefined && lng !== undefined && !isNaN(dateVal)) {
                nodes.push({
                    file: file,
                    lat: Number(lat),
                    lng: Number(lng),
                    date: dateVal,
                    color: fm.markerColor || "#FF0000"
                });
            }
        }

        nodes.sort((a, b) => a.date - b.date);

        nodes.forEach((node, index) => {
            const current = L.latLng(node.lat, node.lng);

            L.circleMarker(current, {
                radius: 6,
                fillColor: node.color,
                color: "#fff",
                weight: 1,
                fillOpacity: 1
            }).addTo(this.map!).bindPopup(node.file.basename);

            if (index > 0) {
                const prev = L.latLng(nodes[index - 1].lat, nodes[index - 1].lng);
                L.polyline([prev, current], {
                    color: node.color,
                    weight: 2,
                    dashArray: '5, 5'
                }).addTo(this.map!);
            }
        });

        // If data exists, fit the map to show it
        if (nodes.length > 0) {
            const group = new L.FeatureGroup(nodes.map(n => L.marker([n.lat, n.lng])));
            this.map.fitBounds(group.getBounds().pad(0.1));
        }
    }

    async onClose() {
        this.map?.remove();
    }
}