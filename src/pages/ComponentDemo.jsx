import React, { useState, useMemo, useCallback, useRef } from 'react';
import { useTheme } from '@contexts/ThemeContext';
import { GALLERY_THEMES } from '@styles/theme.gallery.js';
import {
    Page,
    Container,
    Button,
    ButtonGroup,
    FloatingActionButton,
    Card,
    Input,
    Typography,
    Select,
    Switch,
    Badge,
    ProgressBar,
    CircularProgress,
    Icon,
    Divider,
    Genie,
    Data,
    TreeView,
    Editor,
    Flow,
    Image,
    Video,
    Audio,
    Model3D,
    PdfViewer,
    Frame,
    Slides,
    Sheet,
    Chart,
    Reveal,
    ScrollWords,
    RotatingWords,
    ScrollCount,
    CHART_KINDS,
    BACKGROUNDS,
    BACKGROUND_EFFECTS,
    BACKGROUND_TONES,
    BACKGROUND_INTENSITIES,
    BACKGROUND_SIZES,
    BACKGROUND_MOTIONS,
    BACKGROUND_FADES,
} from '@components/Components';

/**
 * Component Demo Refactored - Interactive Component Playground
 * 
 * Three-Section Layout:
 * 1. Component Selector - ButtonGroup to choose which component to demo
 * 2. Live Demo Area - Visual display of the selected component with current props
 * 3. Props Control Panel - Dynamic tabs with inputs/selects to modify component props in real-time
 */

// =============================================================================
// COMPONENT METADATA CONFIGURATION
// =============================================================================

const STANDARD_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
const SMALL_SIZES = ['xxs', ...STANDARD_SIZES];
const EXTENDED_TEXT_SIZES = [...SMALL_SIZES, '2xl', '3xl', '4xl'];
const STATUS_COLORS = ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error'];
const BADGE_COLORS = ['default', ...STATUS_COLORS];
const PROGRESS_COLORS = ['default', ...STATUS_COLORS];
const TEXT_COLORS = ['default', ...STATUS_COLORS, 'muted', 'neutral', 'info', 'header', 'contrast'];
const MEDIA_COLORS = ['default', 'primary', 'secondary', 'tertiary'];
const TREEVIEW_COLORS = ['default', 'surface', 'background', 'primary', 'secondary', 'tertiary'];
const THEME_OVERRIDES = [null, 'modern', 'minimal', 'vibrant', 'admin', 'pink', ...GALLERY_THEMES.map((doc) => doc.slug)];
const THEME_OPTION_LABELS = {
    null: 'Inherit Theme',
    modern: 'Modern',
    minimal: 'Minimal',
    vibrant: 'Vibrant',
    admin: 'Admin',
    pink: 'Pink',
    ...Object.fromEntries(GALLERY_THEMES.map((doc) => [doc.slug, doc.name]))
};
const FAB_SIZES = STANDARD_SIZES; // ['xs', 'sm', 'md', 'lg', 'xl']
const FAB_VARIANTS = STATUS_COLORS;
const FAB_POSITIONS = ['top-left', 'top', 'top-right', 'left', 'right', 'bottom-left', 'bottom', 'bottom-right'];
const FAB_PARENT_TYPES = ['auto', 'page', 'card', 'container'];
const COMMON_LAYOUTS = ['block', 'flex', 'flex-column', 'grid', 'multicolumn', 'positioned'];
const COMMON_GAPS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'];
const LAYOUT_GAPS = [...COMMON_GAPS, '2xl', '3xl', '4xl'];
const COMMON_PADDING = ['none', 'xs', 'sm', 'md', 'lg', 'xl'];
const COLUMN_OPTIONS = [1, 2, 3, 4, 5, 6, 'auto', 'auto-sm', 'auto-lg'];
const ALIGN_OPTIONS = ['start', 'center', 'end', 'stretch', 'baseline'];
const FLEX_JUSTIFY_OPTIONS = ['start', 'center', 'end', 'between', 'around', 'evenly'];
const JUSTIFY_OPTIONS = [...FLEX_JUSTIFY_OPTIONS, 'wrap'];
const FILL_COLORS = [null, 'surface', 'surface-alt', 'background', 'primary', 'secondary', 'tertiary'];
const GENIE_TRIGGERS = ['click', 'hover', 'contextmenu'];

// A two-page PDF built in the browser, so the PdfViewer demo needs no file
const createSamplePdf = () => {
    const pageTexts = ['Sample document, page 1', 'Sample document, page 2'];
    const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        `<< /Type /Pages /Kids [${pageTexts.map((_, index) => `${4 + index * 2} 0 R`).join(' ')}] /Count ${pageTexts.length} >>`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
    ];
    pageTexts.forEach((text, index) => {
        const stream = `BT /F1 24 Tf 72 700 Td (${text}) Tj ET`;
        objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + index * 2} 0 R >>`);
        objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    });
    let body = '%PDF-1.4\n';
    const offsets = objects.map((object, index) => {
        const at = body.length;
        body += `${index + 1} 0 obj\n${object}\nendobj\n`;
        return at;
    });
    const xref = body.length;
    body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return new Blob([body], { type: 'application/pdf' });
};

const SAMPLE_FRAME_HTML = '<style>body{font-family:var(--app-font,sans-serif);color:var(--app-text);background:var(--app-background);padding:16px}</style><h2>Sample page</h2><p>This page runs in a sealed frame with no network access.</p><button id="count">Clicked 0 times</button><script>var n=0;document.getElementById("count").onclick=function(){n++;this.textContent="Clicked "+n+" times"}</script>';

const SAMPLE_SHEET_CSV = 'Item,Category,Quantity,Unit price\nNotebook,Stationery,120,2.5\nDesk lamp,Lighting,15,24\nOffice chair,Furniture,8,89.99\nStapler,Stationery,40,6.75\nMonitor stand,Furniture,22,31.5';

// Decorative background props shared by Page, Container and Card
const BACKGROUND_DEFAULT_PROPS = {
    background: null,
    backgroundTone: 'auto',
    backgroundIntensity: 'subtle',
    backgroundSize: 'md',
    backgroundMotion: null,
    backgroundFade: 'none',
    effect: null
};

const BACKGROUND_PROP_CONFIGS = {
    effect: {
        type: 'select',
        label: 'Effect (over the background)',
        group: 'Background',
        options: [null, ...BACKGROUND_EFFECTS],
        optionLabels: { null: 'None' }
    },
    background: {
        type: 'select',
        label: 'Background',
        group: 'Background',
        options: [null, ...BACKGROUNDS],
        optionLabels: { null: 'None' }
    },
    backgroundTone: {
        type: 'select',
        label: 'Tone (theme color)',
        group: 'Background',
        options: BACKGROUND_TONES
    },
    backgroundIntensity: {
        type: 'select',
        label: 'Intensity',
        group: 'Background',
        options: BACKGROUND_INTENSITIES
    },
    backgroundSize: {
        type: 'select',
        label: 'Pattern Size',
        group: 'Background',
        options: BACKGROUND_SIZES
    },
    backgroundMotion: {
        type: 'select',
        label: 'Motion',
        group: 'Background',
        options: [null, ...BACKGROUND_MOTIONS],
        optionLabels: { null: 'Default' }
    },
    backgroundFade: {
        type: 'select',
        label: 'Fade',
        group: 'Background',
        options: BACKGROUND_FADES
    }
};

// Genie configuration helpers - these create the actual genie objects
// MUST be defined BEFORE COMPONENT_METADATA so they're available when defaultProps are set
const createDataRowGenieConfig = (trigger = 'click') => ({
    trigger,
    variant: 'card',
    position: 'auto',
    content: (item) => (
        <Container layout="flex-column" gap="xs" padding="sm" width="220px">
            <Typography size="sm" weight="semibold">{item.name}</Typography>
            <Typography size="xs">{item.email}</Typography>
            <Typography size="xs">Role: {item.role}</Typography>
            <Badge size="sm" color={item.status === 'Active' ? 'success' : 'warning'}>
                {item.status}
            </Badge>
        </Container>
    )
});

// The helper buttons the demo FAB unfolds when "Helper buttons" is on.
const DEMO_FAB_ACTIONS = [
    { icon: 'FiEdit', label: 'Write a note' },
    { icon: 'FiImage', label: 'Add a picture' },
    { icon: 'FiShare2', label: 'Share' }
];

const createFabGenieConfig = (trigger = 'click') => ({
    trigger,
    variant: 'popover',
    position: 'auto',
    content: ({ onClose }) => (
        <Container layout="flex-column" gap="sm" padding="sm" width="200px">
            <Typography size="sm" weight="semibold">Quick Actions</Typography>
            <Button size="sm" variant="ghost" onClick={onClose}>
                <Icon name="FiEdit" size="sm" /> Compose
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
                <Icon name="FiShare2" size="sm" /> Share
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
                <Icon name="FiSettings" size="sm" /> Settings
            </Button>
        </Container>
    )
});

const createButtonGenieConfig = (trigger = 'click') => ({
    trigger,
    variant: 'popover',
    position: 'auto',
    content: ({ onClose }) => (
        <Container layout="flex-column" gap="xs" padding="sm" width="180px">
            <Typography size="xs" weight="semibold">Button Actions</Typography>
            <Button size="xs" variant="ghost" onClick={onClose}>
                <Icon name="FiCopy" size="xs" /> Copy
            </Button>
            <Button size="xs" variant="ghost" onClick={onClose}>
                <Icon name="FiEdit2" size="xs" /> Edit
            </Button>
        </Container>
    )
});

const createCardGenieConfig = (trigger = 'click') => ({
    trigger,
    variant: 'popover',
    position: 'auto',
    content: ({ onClose }) => (
        <Container layout="flex-column" gap="xs" padding="sm" width="180px">
            <Typography size="xs" weight="semibold">Card Actions</Typography>
            <Button size="xs" variant="ghost" onClick={onClose}>
                <Icon name="FiMaximize2" size="xs" /> Expand
            </Button>
            <Button size="xs" variant="ghost" onClick={onClose}>
                <Icon name="FiShare2" size="xs" /> Share
            </Button>
        </Container>
    )
});

const createContainerGenieConfig = (trigger = 'click') => ({
    trigger,
    variant: 'popover',
    position: 'auto',
    content: ({ onClose }) => (
        <Container layout="flex-column" gap="xs" padding="sm" width="180px">
            <Typography size="xs" weight="semibold">Container Actions</Typography>
            <Button size="xs" variant="ghost" onClick={onClose}>
                <Icon name="FiLayout" size="xs" /> Configure
            </Button>
            <Button size="xs" variant="ghost" onClick={onClose}>
                <Icon name="FiCopy" size="xs" /> Duplicate
            </Button>
        </Container>
    )
});

const COMPONENT_METADATA = {
    Typography: {
        component: Typography,
        defaultProps: {
            children: 'Sample Text for Animation Demo ',
            as: 'p',
            size: 'xl',
            weight: 'bold',
            color: 'default',
            font: 'primary',
            align: null,
            theme: null,
            animation: 'blur',
            animateOn: 'mount',
            animationDelay: 0,
            animationDuration: 600,
            animationStagger: 50,
            animationConfig: {
                splitBy: 'words',
                direction: 'top',
                sequential: false,
                revealDirection: 'start',
                loop: false,
                showCursor: true,
                typingSpeed: 50,
                deletingSpeed: 30,
                maxIterations: 10,
                showBorder: false,
                cursorCharacter: '|',
                reserveSpace: true,
                borderColor: 'primary',
            }
        },
        propConfigs: {
            children: { type: 'text', label: 'Text Content', group: 'Content' },
            as: {
                type: 'select',
                label: 'Element',
                group: 'Content',
                options: ['p', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'label']
            },
            align: {
                type: 'select',
                label: 'Text Align',
                group: 'Appearance',
                options: [null, 'left', 'center', 'right'],
                optionLabels: { null: 'Inherit' }
            },
            href: { type: 'text', label: 'Link URL (renders a link)', group: 'Content', placeholder: 'e.g., https://example.com or /home' },
            target: {
                type: 'select',
                label: 'Link Target',
                group: 'Content',
                options: [null, '_blank', '_self'],
                optionLabels: { null: 'Automatic' }
            },
            truncate: { type: 'boolean', label: 'Truncate (one line, needs a width)', group: 'Appearance' },
            width: { type: 'text', label: 'Width', group: 'Appearance', placeholder: 'e.g., 160px' },
            margin: {
                type: 'select',
                label: 'Margin',
                group: 'Spacing',
                options: [null, ...COMMON_GAPS],
                optionLabels: { null: 'Default' }
            },
            padding: {
                type: 'select',
                label: 'Padding',
                group: 'Spacing',
                options: [null, ...COMMON_PADDING],
                optionLabels: { null: 'Default' }
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Appearance',
                options: EXTENDED_TEXT_SIZES
            },
            weight: {
                type: 'select',
                label: 'Font Weight',
                group: 'Appearance',
                options: ['thin', 'extralight', 'light', 'normal', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black']
            },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: TEXT_COLORS
            },
            font: {
                type: 'select',
                label: 'Font Family',
                group: 'Appearance',
                options: ['primary', 'secondary', 'monospace']
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            animation: {
                type: 'select',
                label: 'Animation Type',
                group: 'Animation',
                options: ['none', 'blur', 'fade', 'slide', 'decrypt', 'gradient', 'shiny', 'glitch', 'typewriter', 'circular', 'proximity', 'focus', 'scramble']
            },
            animateOn: {
                type: 'select',
                label: 'Trigger',
                group: 'Animation',
                options: ['mount', 'hover']
            },
            animationDelay: {
                type: 'number',
                label: 'Delay (ms)',
                group: 'Animation',
                min: 0,
                max: 5000
            },
            animationDuration: {
                type: 'number',
                label: 'Duration (ms)',
                group: 'Animation',
                min: 100,
                max: 5000
            },
            animationStagger: {
                type: 'number',
                label: 'Stagger (ms)',
                group: 'Animation',
                min: 0,
                max: 500
            },
            'animationConfig.splitBy': {
                type: 'select',
                label: 'Split By',
                group: 'Animation Config',
                options: ['characters', 'words'],
                applyTo: ['blur', 'fade', 'slide']
            },
            'animationConfig.direction': {
                type: 'select',
                label: 'Direction',
                group: 'Animation Config',
                options: ['top', 'bottom', 'left', 'right'],
                applyTo: ['blur', 'slide']
            },
            'animationConfig.sequential': {
                type: 'boolean',
                label: 'Sequential Reveal',
                group: 'Animation Config',
                applyTo: ['decrypt']
            },
            'animationConfig.revealDirection': {
                type: 'select',
                label: 'Reveal From',
                group: 'Animation Config',
                options: ['start', 'end', 'center'],
                applyTo: ['decrypt']
            },
            'animationConfig.loop': {
                type: 'boolean',
                label: 'Loop Animation',
                group: 'Animation Config',
                applyTo: ['typewriter']
            },
            'animationConfig.showCursor': {
                type: 'boolean',
                label: 'Show Cursor',
                group: 'Animation Config',
                applyTo: ['typewriter']
            },
            'animationConfig.cursorCharacter': {
                type: 'text',
                label: 'Cursor Character',
                group: 'Animation Config',
                applyTo: ['typewriter']
            },
            'animationConfig.reserveSpace': {
                type: 'boolean',
                label: 'Reserve Space',
                group: 'Animation Config',
                applyTo: ['typewriter']
            },
            'animationConfig.maxIterations': {
                type: 'number',
                label: 'Max Iterations',
                group: 'Animation Config',
                min: 1,
                max: 50,
                applyTo: ['decrypt']
            },
            'animationConfig.showBorder': {
                type: 'boolean',
                label: 'Show Border',
                group: 'Animation Config',
                applyTo: ['gradient']
            },
            'animationConfig.typingSpeed': {
                type: 'number',
                label: 'Typing Speed (ms)',
                group: 'Animation Config',
                min: 10,
                max: 500,
                applyTo: ['typewriter']
            },
            'animationConfig.deletingSpeed': {
                type: 'number',
                label: 'Deleting Speed (ms)',
                group: 'Animation Config',
                min: 10,
                max: 500,
                applyTo: ['typewriter']
            },
            'animationConfig.spinDuration': {
                type: 'number',
                label: 'Spin Duration (ms)',
                group: 'Animation Config',
                min: 1000,
                max: 30000,
                applyTo: ['circular']
            },
            'animationConfig.onHover': {
                type: 'select',
                label: 'Hover Effect',
                group: 'Animation Config',
                options: ['speedUp', 'pause', 'reverse', 'grow'],
                applyTo: ['circular']
            },
            'animationConfig.circularSize': {
                type: 'number',
                label: 'Circle Size (px)',
                group: 'Animation Config',
                min: 100,
                max: 500,
                applyTo: ['circular']
            },
            'animationConfig.circularFontSize': {
                type: 'number',
                label: 'Font Size (px)',
                group: 'Animation Config',
                min: 12,
                max: 48,
                applyTo: ['circular']
            },
            'animationConfig.proximityRadius': {
                type: 'number',
                label: 'Proximity Radius (px)',
                group: 'Animation Config',
                min: 50,
                max: 300,
                applyTo: ['proximity']
            },
            'animationConfig.fromFontWeight': {
                type: 'number',
                label: 'Min Font Weight',
                group: 'Animation Config',
                min: 100,
                max: 900,
                step: 100,
                applyTo: ['proximity']
            },
            'animationConfig.toFontWeight': {
                type: 'number',
                label: 'Max Font Weight',
                group: 'Animation Config',
                min: 100,
                max: 900,
                step: 100,
                applyTo: ['proximity']
            },
            // Focus animation config
            'animationConfig.blurAmount': {
                type: 'number',
                label: 'Blur Amount (px)',
                group: 'Animation Config',
                min: 0,
                max: 20,
                step: 1,
                applyTo: ['focus']
            },
            'animationConfig.focusMode': {
                type: 'select',
                label: 'Focus Mode',
                group: 'Animation Config',
                options: ['auto', 'manual'],
                applyTo: ['focus']
            },
            'animationConfig.borderColor': {
                type: 'select',
                label: 'Border Color',
                group: 'Animation Config',
                options: [null, 'primary', 'secondary', 'tertiary', 'success', 'warning', 'error'],
                optionLabels: { null: 'None' },
                applyTo: ['focus']
            },
            'animationConfig.pauseDuration': {
                type: 'number',
                label: 'Pause Duration (ms)',
                group: 'Animation Config',
                min: 0,
                max: 5000,
                step: 100,
                applyTo: ['focus', 'typewriter']
            },
            // Scramble animation config
            'animationConfig.scrambleRadius': {
                type: 'number',
                label: 'Scramble Radius (px)',
                group: 'Animation Config',
                min: 50,
                max: 300,
                step: 10,
                applyTo: ['scramble']
            },
            'animationConfig.scrambleSpeed': {
                type: 'number',
                label: 'Scramble Speed',
                group: 'Animation Config',
                min: 0.1,
                max: 5,
                step: 0.1,
                applyTo: ['scramble']
            },
            'animationConfig.scrambleChars': {
                type: 'text',
                label: 'Scramble Characters',
                group: 'Animation Config',
                applyTo: ['scramble']
            }
        },
        description: 'Flexible typography component for all text content with animations'
    },
    Button: {
        component: Button,
        defaultProps: {
            children: 'Click Me',
            color: 'primary',
            variant: null,
            size: 'md',
            align: 'center',
            flat: false,
            round: false,
            disabled: false,
            selected: false,
            icon: '',
            iconPosition: 'left',
            theme: null,
            genie: createButtonGenieConfig('click'),
            genieTrigger: 'click'
        },
        propConfigs: {
            children: { type: 'text', label: 'Button Text', group: 'Content' },
            title: { type: 'text', label: 'Helper Text (shown on hover)', group: 'Content' },
            icon: {
                type: 'text',
                label: 'Icon Name (Demo Only)',
                group: 'Content',
                placeholder: 'e.g., FiSave, FiEdit, FiTrash - Leave empty for no icon'
            },
            iconPosition: {
                type: 'select',
                label: 'Icon Position (Demo Only)',
                group: 'Content',
                options: ['left', 'right']
            },
            color: { 
                type: 'select', 
                label: 'Color', 
                group: 'Appearance',
                options: STATUS_COLORS
            },
            variant: {
                type: 'select',
                label: 'Variant',
                group: 'Appearance',
                options: [null, 'border-shadow', 'ghost', 'solid'],
                optionLabels: { null: 'Default', 'border-shadow': 'Border Shadow', 'ghost': 'Ghost', 'solid': 'Solid' }
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: SMALL_SIZES
            },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 200px, 100%' },
            align: {
                type: 'select',
                label: 'Content Alignment (needs a width)',
                group: 'Appearance',
                options: ['start', 'center', 'end']
            },
            flat: { type: 'boolean', label: 'Flat (no hover lift)', group: 'Appearance' },
            round: { type: 'boolean', label: 'Round (for a single icon)', group: 'Appearance' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            disabled: { type: 'boolean', label: 'Disabled', group: 'State' },
            selected: { type: 'boolean', label: 'Selected', group: 'State' },
            genieTrigger: {
                type: 'select',
                label: 'Genie Trigger',
                group: 'Genie',
                options: ['click', 'hover', 'contextmenu']
            }
        },
        description: 'Interactive button with theme support and multiple variants'
    },
    
    Input: {
        component: Input,
        defaultProps: {
            type: 'text',
            variant: 'default',
            color: 'primary',
            size: 'md',
            placeholder: 'Enter text...',
            label: 'Input Label',
            value: '',
            disabled: false,
            required: false,
            validationState: 'default',
            helpText: '',
            icon: '',
            iconPosition: 'left',
            multiline: false,
            rows: 3,
            checked: false,
            indeterminate: false,
            validate: false,
            minLength: null,
            maxLength: null,
            dictation: false,
            width: null,
            theme: null
        },
        propConfigs: {
            type: {
                type: 'select',
                label: 'Input Type',
                group: 'Basic',
                options: ['text', 'password', 'email', 'search', 'date', 'file', 'checkbox', 'range']
            },
            checked: { type: 'boolean', label: 'Checked (checkbox type)', group: 'Basic' },
            indeterminate: { type: 'boolean', label: 'Indeterminate (checkbox type)', group: 'Basic' },
            dictation: { type: 'boolean', label: 'Dictation Button', group: 'Basic' },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 240px, 100%' },
            variant: {
                type: 'select',
                label: 'Variant',
                group: 'Appearance',
                options: ['default', 'outline', 'filled', 'underline', 'floating']
            },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: ['primary', 'secondary', 'tertiary']
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: SMALL_SIZES
            },
            placeholder: { type: 'text', label: 'Placeholder', group: 'Content' },
            label: { type: 'text', label: 'Label', group: 'Content' },
            helpText: { type: 'text', label: 'Help Text', group: 'Content' },
            icon: { type: 'text', label: 'Icon Name', group: 'Content', placeholder: 'e.g., FiSearch' },
            iconPosition: {
                type: 'select',
                label: 'Icon Position',
                group: 'Appearance',
                options: ['left', 'right']
            },
            disabled: { type: 'boolean', label: 'Disabled', group: 'State' },
            required: { type: 'boolean', label: 'Required', group: 'State' },
            validate: { type: 'boolean', label: 'Validate (checks on blur)', group: 'State' },
            minLength: { type: 'number', label: 'Min Length (with Validate)', group: 'State', min: 0, max: 100 },
            maxLength: { type: 'number', label: 'Max Length (with Validate)', group: 'State', min: 0, max: 100 },
            validationState: {
                type: 'select',
                label: 'Validation State',
                group: 'State',
                options: ['default', 'success', 'warning', 'error']
            },
            multiline: { type: 'boolean', label: 'Multiline (Textarea)', group: 'Basic' },
            rows: { type: 'number', label: 'Rows (for Multiline)', group: 'Basic', min: 1, max: 20 },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Versatile input component with multiple styles and validation states'
    },

    Select: {
        component: Select,
        defaultProps: {
            variant: 'default',
            color: 'primary',
            size: 'md',
            multiSelect: false,
            options: [
                { value: 'option1', label: 'Option 1' },
                { value: 'option2', label: 'Option 2' },
                { value: 'option3', label: 'Option 3' },
                { value: 'option4', label: 'Option 4' }
            ],
            value: 'option1',
            placeholder: 'Search options...',
            label: 'Select Label',
            disabled: false,
            required: false,
            validate: false,
            menu: true,
            validationState: 'default',
            helpText: '',
            width: null,
            theme: null
        },
        propConfigs: {
            variant: {
                type: 'select',
                label: 'Variant',
                group: 'Appearance',
                options: ['default', 'outline', 'filled', 'underline']
            },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: ['primary', 'secondary', 'tertiary']
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: SMALL_SIZES
            },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 240px, 100%' },
            multiSelect: { type: 'boolean', label: 'Multi-Select Mode', group: 'Basic' },
            menu: { type: 'boolean', label: 'Dropdown Menu', group: 'Basic' },
            label: { type: 'text', label: 'Label', group: 'Content' },
            placeholder: { type: 'text', label: 'Placeholder', group: 'Content' },
            helpText: { type: 'text', label: 'Help Text', group: 'Content' },
            disabled: { type: 'boolean', label: 'Disabled', group: 'State' },
            required: { type: 'boolean', label: 'Required', group: 'State' },
            validate: { type: 'boolean', label: 'Validate (checks on blur)', group: 'State' },
            validationState: {
                type: 'select',
                label: 'Validation State',
                group: 'State',
                options: ['default', 'success', 'warning', 'error']
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Searchable dropdown with single or multi-select support'
    },

    Switch: {
        component: Switch,
        defaultProps: {
            checked: false,
            label: 'Toggle Switch',
            disabled: false,
            size: 'md',
            theme: null
        },
        propConfigs: {
            label: { type: 'text', label: 'Label', group: 'Content' },
            checked: { type: 'boolean', label: 'Checked', group: 'State' },
            disabled: { type: 'boolean', label: 'Disabled', group: 'State' },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: STANDARD_SIZES
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Toggle switch component for binary choices'
    },

    Badge: {
        component: Badge,
        defaultProps: {
            children: 'Badge',
            color: 'default',
            size: 'md',
            theme: null
        },
        propConfigs: {
            children: { type: 'text', label: 'Badge Text', group: 'Content' },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: BADGE_COLORS
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: SMALL_SIZES
            },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 120px' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Small status indicator with theme colors'
    },

    Chart: {
        component: Chart,
        defaultProps: {
            kind: 'line',
            x: 'month',
            title: 'Visits by month',
            unit: '',
            height: 220,
            emphasis: '',
            data: [
                { month: 'Jan', web: 820, app: 410, email: 160 },
                { month: 'Feb', web: 910, app: 480, email: 150 },
                { month: 'Mar', web: 870, app: 560, email: 190 },
                { month: 'Apr', web: 1040, app: 650, email: 210 },
                { month: 'May', web: 1120, app: 720, email: 200 },
                { month: 'Jun', web: 1210, app: 830, email: 240 }
            ]
        },
        propConfigs: {
            kind: { type: 'select', label: 'Kind', group: 'Content', options: CHART_KINDS.filter((kind) => kind !== 'meter' && kind !== 'sparkline') },
            title: { type: 'text', label: 'Title', group: 'Content' },
            unit: { type: 'text', label: 'Unit ($, %, or a word)', group: 'Content' },
            emphasis: { type: 'select', label: 'Emphasis', group: 'Appearance', options: ['', 'web', 'app', 'email'] },
            height: { type: 'number', label: 'Height', group: 'Size', min: 120, max: 600 }
        },
        description: 'Charts any rows of numbers: line, area, column, bar, stacked, segmented or scatter. One series takes the primary colour; several take colour-blind-checked slots. Hover or arrow keys read every value; Table shows them all.'
    },

    Reveal: {
        component: ({ from, children }) => (
            <Container layout="grid" columns={3} gap="md" padding="none" width="100%">
                {[0, 1, 2].map((index) => (
                    <Reveal key={`${from}-${index}`} from={from} delay={index}>
                        <Card padding="md"><Typography size="sm">{children} {index + 1}</Typography></Card>
                    </Reveal>
                ))}
            </Container>
        ),
        defaultProps: { from: 'up', children: 'Appears as it scrolls into view' },
        propConfigs: {
            from: { type: 'select', label: 'Comes in from', group: 'Content', options: ['up', 'down', 'left', 'right', 'scale', 'blur'] },
            children: { type: 'text', label: 'Text', group: 'Content' }
        },
        description: 'Scroll motion for long pages, in Scroll.jsx: Reveal (a part comes in once as it is seen), ScrollWords (words light up as they are read), ScrollZoom (a panel grows into place), ScrollScene with SceneSteps (a pinned stretch whose steps move and fade with the scroll, and shrink to fit the screen), ScrollTrack (panels travel sideways for as long as the row is wide), ScrollAway (a part sinks back as it leaves), ScrollRail (a line down the page with a stop for each part), Parallax, ScrollCount and RotatingWords. With reduced motion nothing moves by itself.'
    },

    ScrollWords: {
        component: ScrollWords,
        defaultProps: { text: 'Words light up one after another as the page is scrolled, the way a product page tells its story.' },
        propConfigs: { text: { type: 'text', label: 'Text', group: 'Content' } },
        description: 'Text whose words light up as it moves up the screen. Scroll the page to see it.'
    },

    RotatingWords: {
        component: ({ start, words }) => <Typography size="2xl" weight="semibold">{start} <RotatingWords words={String(words).split(',').map((word) => word.trim()).filter(Boolean)} /></Typography>,
        defaultProps: { start: 'Built for', words: 'teams, makers, small shops' },
        propConfigs: {
            start: { type: 'text', label: 'Fixed words', group: 'Content' },
            words: { type: 'text', label: 'Words that take turns (commas)', group: 'Content' }
        },
        description: 'Words typed in and taken out in turn, in the primary colour, for a hero heading.'
    },

    ScrollCount: {
        component: ({ to, label }) => <Typography size="2xl" weight="semibold"><ScrollCount to={Number(to) || 0} /> {label}</Typography>,
        defaultProps: { to: 12840, label: 'files saved' },
        propConfigs: {
            to: { type: 'number', label: 'Counts to', group: 'Content', min: 0, max: 10000000 },
            label: { type: 'text', label: 'Words after', group: 'Content' }
        },
        description: 'A number that counts up the first time it is seen.'
    },

    ProgressBar: {
        component: ProgressBar,
        defaultProps: {
            value: 65,
            max: 100,
            size: 'md',
            showPercentage: true,
            showLabel: true,
            label: 'Storage used',
            animated: false,
            striped: false,
            color: 'default',
            theme: null
        },
        propConfigs: {
            value: { type: 'number', label: 'Current Value', group: 'Content', min: 0, max: 100 },
            max: { type: 'number', label: 'Max Value', group: 'Content', min: 1, max: 100 },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: STANDARD_SIZES
            },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: PROGRESS_COLORS
            },
            showPercentage: { type: 'boolean', label: 'Show Percentage (needs a label row)', group: 'Display' },
            showLabel: { type: 'boolean', label: 'Show Label Row', group: 'Display' },
            label: { type: 'text', label: 'Label Text', group: 'Content' },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 320px, 100%' },
            animated: { type: 'boolean', label: 'Animated', group: 'Appearance' },
            striped: { type: 'boolean', label: 'Striped Pattern', group: 'Appearance' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Progress indicator with multiple visual styles'
    },

    CircularProgress: {
        component: CircularProgress,
        defaultProps: {
            size: 'md',
            color: 'primary',
            speed: 'default',
            strokeWidth: null,
            theme: null
        },
        propConfigs: {
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: STANDARD_SIZES
            },
            strokeWidth: { type: 'number', label: 'Stroke Width (0 = size default)', group: 'Size', min: 0, max: 12, step: 0.5 },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: STATUS_COLORS
            },
            speed: {
                type: 'select',
                label: 'Animation Speed',
                group: 'Appearance',
                options: ['slow', 'default', 'fast']
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Circular loading spinner with animated rotation'
    },



    Icon: {
        component: Icon,
        defaultProps: {
            name: 'FiHome',
            size: 'md',
            color: 'primary',
            hover: false,
            clickable: false,
            theme: null
        },
        propConfigs: {
            name: { 
                type: 'text', 
                label: 'Icon Name (react-icons)', 
                group: 'Content',
                placeholder: 'e.g., FiHome, MdSettings'
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: [...STANDARD_SIZES, '2xl']
            },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'text', 'contrast']
            },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 48px' },
            height: { type: 'text', label: 'Height', group: 'Size', placeholder: 'e.g., 48px' },
            hover: { type: 'boolean', label: 'Hover Effect', group: 'Behavior' },
            clickable: { type: 'boolean', label: 'Clickable Style', group: 'Behavior' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Icon component supporting react-icons library'
    },

    Divider: {
        component: Divider,
        defaultProps: {
            orientation: 'horizontal',
            color: 'default',
            size: 'sm',
            variant: 'solid',
            animated: null,
            label: 'Section',
            margin: 'none',
            theme: null
        },
        propConfigs: {
            orientation: {
                type: 'select',
                label: 'Orientation',
                group: 'Layout',
                options: ['horizontal', 'vertical']
            },
            label: { type: 'text', label: 'Label', group: 'Content' },
            color: {
                type: 'select',
                label: 'Color',
                group: 'Appearance',
                options: ['default', ...STATUS_COLORS, 'surface']
            },
            size: {
                type: 'select',
                label: 'Thickness',
                group: 'Size',
                options: STANDARD_SIZES
            },
            variant: {
                type: 'select',
                label: 'Line Style',
                group: 'Appearance',
                options: ['solid', 'dashed', 'dotted']
            },
            animated: {
                type: 'select',
                label: 'Animation',
                group: 'Appearance',
                options: [null, 'shimmer', 'pulse', 'gradient', 'expand'],
                optionLabels: { null: 'None' }
            },
            margin: {
                type: 'select',
                label: 'Margin',
                group: 'Spacing',
                options: COMMON_GAPS
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Visual separator with optional label, line styles and animation'
    },

    Page: {
        component: Page,
        defaultProps: {
            layout: 'flex-column',
            gap: 'lg',
            padding: 'lg',
            align: 'start',
            justify: 'start',
            columns: 1,
            title: '',
            lead: '',
            frame: false,
            actions: false,
            brand: false,
            theme: null,
            backgroundColor: null,
            ...BACKGROUND_DEFAULT_PROPS
        },
        propConfigs: {
            title: { type: 'text', label: 'Page Title (frames the page)', group: 'Content' },
            lead: { type: 'text', label: 'Lead (needs a title or frame)', group: 'Content', placeholder: 'One line under the title' },
            frame: { type: 'boolean', label: 'Frame (one 1280px column)', group: 'Layout' },
            actions: { type: 'boolean', label: 'Sample Actions', group: 'Content' },
            brand: { type: 'boolean', label: 'Sample Brand (frames the page)', group: 'Content' },
            layout: {
                type: 'select',
                label: 'Layout Type',
                group: 'Layout',
                options: [...COMMON_LAYOUTS, 'flex-wrap']
            },
            columns: {
                type: 'select',
                label: 'Columns (grid and multicolumn)',
                group: 'Layout',
                options: COLUMN_OPTIONS
            },
            align: {
                type: 'select',
                label: 'Align Items',
                group: 'Layout',
                options: ALIGN_OPTIONS
            },
            justify: {
                type: 'select',
                label: 'Justify Content',
                group: 'Layout',
                options: FLEX_JUSTIFY_OPTIONS
            },
            gap: {
                type: 'select',
                label: 'Gap',
                group: 'Spacing',
                options: LAYOUT_GAPS
            },
            padding: {
                type: 'select',
                label: 'Padding',
                group: 'Spacing',
                options: COMMON_PADDING
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            backgroundColor: {
                type: 'select',
                label: 'Background Variant',
                group: 'Appearance',
                options: FILL_COLORS,
                optionLabels: { null: 'Theme Default' }
            },
            ...BACKGROUND_PROP_CONFIGS
        },
        description: 'Top-level page wrapper; changes here apply to this demo page itself'
    },
    Card: {
        component: Card,
        defaultProps: {
            padding: 'lg',
            layout: 'flex',
            gap: 'lg',
            columns: 1,
            align: 'center',
            justify: 'center',
            hover: null,
            shadow: false,
            bordered: true,
            borderColor: null,
            borderStrength: 'normal',
            borderStyle: 'solid',
            radius: null,
            wrap: true,
            theme: null,
            width: '70%',
            innerWidth: '50%',
            innerHeight: '',
            innerResizable: 'both',
            innerWhich: 'first two',
            resizable: 'none',
            backgroundColor: null,
            ...BACKGROUND_DEFAULT_PROPS,
            background: 'plus',
            genie: createCardGenieConfig('click'),
            genieTrigger: 'click'
        },
        propConfigs: {
            padding: {
                type: 'select',
                label: 'Padding',
                group: 'Spacing',
                options: COMMON_PADDING
            },
            shadow: { type: 'boolean', label: 'Raised (soft shadow)', group: 'Appearance' },
            bordered: { type: 'boolean', label: 'Outline', group: 'Appearance' },
            borderColor: {
                type: 'select',
                label: 'Outline Color',
                group: 'Appearance',
                options: [null, 'primary', 'secondary', 'tertiary'],
                optionLabels: { null: 'Theme Default' }
            },
            borderStrength: {
                type: 'select',
                label: 'Outline Strength',
                group: 'Appearance',
                options: ['normal', 'soft']
            },
            borderStyle: {
                type: 'select',
                label: 'Outline Style',
                group: 'Appearance',
                options: ['solid', 'dashed', 'dotted']
            },
            radius: {
                type: 'select',
                label: 'Corner Radius',
                group: 'Appearance',
                options: [null, 'sm', 'md', 'lg', 'xl'],
                optionLabels: { null: 'Theme Default' }
            },
            wrap: { type: 'boolean', label: 'Wrap Items (flex layouts)', group: 'Layout' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            width: {
                type: 'text',
                label: 'Width',
                group: 'Layout',
                placeholder: 'e.g., fit-content, 300px'
            },
            height: {
                type: 'text',
                label: 'Height',
                group: 'Layout',
                placeholder: 'e.g., fit-content, 200px'
            },
            innerWidth: {
                type: 'text',
                label: 'Inner Cards Width',
                group: 'Layout',
                placeholder: 'e.g., 50%, 160px'
            },
            innerHeight: {
                type: 'text',
                label: 'Inner Cards Height',
                group: 'Layout',
                placeholder: 'e.g., 80px'
            },
            innerResizable: {
                type: 'select',
                label: 'Inner cards resizable (drag a border; the others follow the layout)',
                group: 'Resizing',
                options: ['none', 'both', 'horizontal', 'vertical']
            },
            innerWhich: {
                type: 'select',
                label: 'Which inner cards are resizable (the rest never shrink; they are only moved)',
                group: 'Resizing',
                options: ['all', 'first two', 'first only']
            },
            resizable: {
                type: 'select',
                label: 'Outer card resizable (it then grows to make room; otherwise a child stops at its edge)',
                group: 'Resizing',
                options: ['none', 'both', 'horizontal', 'vertical']
            },
            layout: {
                type: 'select',
                label: 'Layout Type',
                group: 'Layout',
                options: COMMON_LAYOUTS
            },
            gap: {
                type: 'select',
                label: 'Gap',
                group: 'Spacing',
                options: LAYOUT_GAPS
            },
            columns: {
                type: 'select',
                label: 'Columns (grid and multicolumn)',
                group: 'Layout',
                options: COLUMN_OPTIONS
            },
            align: {
                type: 'select',
                label: 'Align Items',
                group: 'Layout',
                options: ALIGN_OPTIONS
            },
            justify: {
                type: 'select',
                label: 'Justify Content',
                group: 'Layout',
                options: JUSTIFY_OPTIONS
            },
            hover: { type: 'boolean', label: 'Hover (automatic with onClick)', group: 'Appearance' },
            backgroundColor: {
                type: 'select',
                label: 'Background Variant',
                group: 'Appearance',
                options: FILL_COLORS,
                optionLabels: { null: 'Theme Default' }
            },
            ...BACKGROUND_PROP_CONFIGS,
            genieTrigger: {
                type: 'select',
                label: 'Genie Trigger',
                group: 'Genie',
                options: ['click', 'hover', 'contextmenu']
            }
        },
        description: 'Container with visible styling for content grouping'
    },

    Container: {
        component: Container,
        defaultProps: {
            layout: 'flex',
            gap: 'lg',
            padding: 'md',
            columns: 1,
            wrap: true,
            hoverable: false,
            overflow: null,
            align: 'center',
            justify: 'center',
            theme: null,
            backgroundColor: null,
            ...BACKGROUND_DEFAULT_PROPS,
            genie: createContainerGenieConfig('click'),
            genieTrigger: 'click',
            resizable: 'none',
            childResizable: 'both'
        },
        propConfigs: {
            resizable: {
                type: 'select',
                label: 'This container resizable',
                group: 'Resizing',
                options: ['none', 'both', 'horizontal', 'vertical']
            },
            childResizable: {
                type: 'select',
                label: 'Inner containers resizable (drag a border; the others follow the layout)',
                group: 'Resizing',
                options: ['none', 'both', 'horizontal', 'vertical']
            },
            layout: {
                type: 'select',
                label: 'Layout Type',
                group: 'Layout',
                options: COMMON_LAYOUTS
            },
            columns: {
                type: 'select',
                label: 'Columns (grid and multicolumn)',
                group: 'Layout',
                options: COLUMN_OPTIONS
            },
            gap: {
                type: 'select',
                label: 'Gap',
                group: 'Spacing',
                options: LAYOUT_GAPS
            },
            padding: {
                type: 'select',
                label: 'Padding',
                group: 'Spacing',
                options: COMMON_PADDING
            },
            wrap: { type: 'boolean', label: 'Wrap Items (flex layouts)', group: 'Layout' },
            overflow: {
                type: 'select',
                label: 'Overflow',
                group: 'Layout',
                options: [null, 'auto', 'hidden', 'scroll', 'visible'],
                optionLabels: { null: 'Default' }
            },
            hoverable: { type: 'boolean', label: 'Hoverable (hover background)', group: 'Appearance' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            width: {
                type: 'text',
                label: 'Width',
                group: 'Layout',
                placeholder: 'e.g., 100%, 300px'
            },
            height: {
                type: 'text',
                label: 'Height',
                group: 'Layout',
                placeholder: 'e.g., 100%, 200px'
            },
            align: {
                type: 'select',
                label: 'Align Items',
                group: 'Layout',
                options: ALIGN_OPTIONS
            },
            justify: {
                type: 'select',
                label: 'Justify Content',
                group: 'Layout',
                options: JUSTIFY_OPTIONS
            },
            backgroundColor: {
                type: 'select',
                label: 'Background Variant',
                group: 'Appearance',
                options: FILL_COLORS,
                optionLabels: { null: 'Theme Default' }
            },
            ...BACKGROUND_PROP_CONFIGS,
            genieTrigger: {
                type: 'select',
                label: 'Genie Trigger',
                group: 'Genie',
                options: ['click', 'hover', 'contextmenu']
            }
        },
        description: 'Flexible layout container with multiple layout modes'
    },

    ButtonGroup: {
        component: ButtonGroup,
        defaultProps: {
            children: null, // Will be handled specially
            size: 'md',
            spaced: false,
            vertical: false,
            wrap: true,
            selectable: true,
            justify: 'center',
            align: 'center',
            width: null,
            theme: null
        },
        propConfigs: {
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: SMALL_SIZES
            },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 100%, 400px' },
            spaced: { type: 'boolean', label: 'Add Spacing Between Buttons', group: 'Layout' },
            vertical: { type: 'boolean', label: 'Vertical (stacked buttons)', group: 'Layout' },
            wrap: { type: 'boolean', label: 'Wrap Buttons', group: 'Layout' },
            justify: {
                type: 'select',
                label: 'Justify (needs a width)',
                group: 'Layout',
                options: FLEX_JUSTIFY_OPTIONS
            },
            align: {
                type: 'select',
                label: 'Align',
                group: 'Layout',
                options: ALIGN_OPTIONS
            },
            selectable: { type: 'boolean', label: 'Selectable (toggle on click)', group: 'Behavior' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Groups buttons together with consistent sizing and shared styling'
    },

    TreeView: {
        component: TreeView,
        defaultProps: {
            data: {
                Documents: {
                    type: 'directory',
                    item: {
                        filePath: '/Documents',
                        type: 'directory',
                        fileName: 'Documents',
                        depth: 1,
                    },
                    children: {
                        Projects: {
                            type: 'directory',
                            item: {
                                filePath: '/Documents/Projects',
                                type: 'directory',
                                fileName: 'Projects',
                                depth: 2,
                            },
                            children: {
                                'Project Alpha.pdf': {
                                    type: 'file',
                                    item: {
                                        filePath: '/Documents/Projects/Project Alpha.pdf',
                                        type: 'file',
                                        fileName: 'Project Alpha.pdf',
                                        depth: 3,
                                    },
                                },
                                'Project Beta.docx': {
                                    type: 'file',
                                    item: {
                                        filePath: '/Documents/Projects/Project Beta.docx',
                                        type: 'file',
                                        fileName: 'Project Beta.docx',
                                        depth: 3,
                                    },
                                },
                            },
                        },
                        'Archive.zip': {
                            type: 'file',
                            item: {
                                filePath: '/Documents/Archive.zip',
                                type: 'file',
                                fileName: 'Archive.zip',
                                depth: 2,
                            },
                        },
                    },
                },
                Media: {
                    type: 'directory',
                    item: {
                        filePath: '/Media',
                        type: 'directory',
                        fileName: 'Media',
                        depth: 1,
                    },
                    children: {
                        'Logo.png': {
                            type: 'file',
                            item: {
                                filePath: '/Media/Logo.png',
                                type: 'file',
                                fileName: 'Logo.png',
                                depth: 2,
                            },
                        },
                    },
                },
            },
            expandedNodes: ['/Documents'],
            selectedNodes: [],
            searchable: false,
            color: 'default',
            size: 'md',
            showIcons: true,
            showConnectors: false,
            multiSelect: false,
            allowDragDrop: false,
            indentSize: 'md',
            expandIcon: 'FiChevronRight',
            collapseIcon: 'FiChevronDown',
            maxDepth: null,
            caseSensitive: false,
            searchPlaceholder: 'Search nodes...',
            genieTrigger: 'contextmenu',
            theme: null,
            getNodeGenie: (node) => ({
                trigger: 'contextmenu',
                variant: 'popover',
                position: 'auto',
                content: () => (
                    <Container layout="flex-column" gap="xs" padding="sm" width="220px">
                        <Typography size="sm" weight="semibold">{node.label}</Typography>
                        <Button size="sm" variant="ghost">
                            <Icon name="FiEye" size="sm" /> View
                        </Button>
                    </Container>
                )
            })
        },
        propConfigs: {
            searchable: { type: 'boolean', label: 'Enable Search', group: 'Features' },
            color: {
                type: 'select',
                label: 'Background Color',
                group: 'Appearance',
                options: TREEVIEW_COLORS
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Appearance',
                options: STANDARD_SIZES
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            showIcons: { type: 'boolean', label: 'Show Expand Icons', group: 'Features' },
            showConnectors: { type: 'boolean', label: 'Show Connectors', group: 'Features' },
            multiSelect: { type: 'boolean', label: 'Allow Multi-Select', group: 'Features' },
            allowDragDrop: { type: 'boolean', label: 'Enable Drag & Drop', group: 'Features' },
            caseSensitive: { type: 'boolean', label: 'Case-Sensitive Search', group: 'Features' },
            searchPlaceholder: { type: 'text', label: 'Search Placeholder', group: 'Features' },
            indentSize: {
                type: 'select',
                label: 'Indent Size',
                group: 'Appearance',
                options: ['sm', 'md', 'lg']
            },
            iconSize: {
                type: 'select',
                label: 'Icon Size',
                group: 'Appearance',
                options: [null, ...STANDARD_SIZES, '2xl'],
                optionLabels: { null: 'From Size' }
            },
            maxDepth: { type: 'number', label: 'Max Depth (0 = top level only)', group: 'Features', min: 0, max: 10 },
            expandIcon: { type: 'text', label: 'Collapsed Icon Name', group: 'Appearance', placeholder: 'e.g., FiChevronRight' },
            collapseIcon: { type: 'text', label: 'Expanded Icon Name', group: 'Appearance', placeholder: 'e.g., FiChevronDown' },
            nodeIcon: { type: 'text', label: 'Node Icon Name', group: 'Appearance', placeholder: 'e.g., FiBox' },
            leafIcon: { type: 'text', label: 'Leaf Icon Name', group: 'Appearance', placeholder: 'e.g., FiFileText' },
            genieTrigger: {
                type: 'select',
                label: 'Node Genie Trigger',
                group: 'Genie',
                options: GENIE_TRIGGERS
            }
        },
        description: 'Hierarchical tree view for displaying nested data structures'
    },

    Data: {
        component: Data,
        defaultProps: {
            data: [
                { 
                    id: 1, 
                    name: 'John Doe', 
                    email: 'john@example.com', 
                    role: 'Admin', 
                    status: 'Active',
                    department: 'Engineering',
                    joinDate: '2022-01-15',
                    salary: 120000,
                    address: {
                        street: '123 Main St',
                        city: 'San Francisco',
                        state: 'CA',
                        zip: '94102'
                    },
                    skills: ['React', 'Node.js', 'Python', 'AWS'],
                    projects: [
                        { name: 'Project Alpha', role: 'Lead', status: 'Completed' },
                        { name: 'Project Beta', role: 'Contributor', status: 'In Progress' }
                    ],
                    metrics: {
                        tasksCompleted: 247,
                        avgRating: 4.8,
                        efficiency: 92
                    }
                },
                { 
                    id: 2, 
                    name: 'Jane Smith', 
                    email: 'jane@example.com', 
                    role: 'User', 
                    status: 'Active',
                    department: 'Design',
                    joinDate: '2021-06-20',
                    salary: 95000,
                    address: {
                        street: '456 Oak Ave',
                        city: 'Portland',
                        state: 'OR',
                        zip: '97201'
                    },
                    skills: ['Figma', 'Adobe XD', 'Sketch', 'CSS'],
                    projects: [
                        { name: 'UI Redesign', role: 'Lead', status: 'Completed' },
                        { name: 'Mobile App', role: 'Lead', status: 'In Progress' }
                    ],
                    metrics: {
                        tasksCompleted: 189,
                        avgRating: 4.9,
                        efficiency: 95
                    }
                },
                { 
                    id: 3, 
                    name: 'Bob Johnson', 
                    email: 'bob@example.com', 
                    role: 'User', 
                    status: 'Inactive',
                    department: 'Marketing',
                    joinDate: '2020-03-10',
                    salary: 75000,
                    address: {
                        street: '789 Pine Rd',
                        city: 'Austin',
                        state: 'TX',
                        zip: '78701'
                    },
                    skills: ['SEO', 'Content Marketing', 'Analytics'],
                    projects: [
                        { name: 'Campaign 2024', role: 'Manager', status: 'Completed' }
                    ],
                    metrics: {
                        tasksCompleted: 156,
                        avgRating: 4.5,
                        efficiency: 88
                    }
                },
                { 
                    id: 4, 
                    name: 'Alice Chen', 
                    email: 'alice@example.com', 
                    role: 'Manager', 
                    status: 'Active',
                    department: 'Engineering',
                    joinDate: '2019-09-01',
                    salary: 145000,
                    address: {
                        street: '321 Elm St',
                        city: 'Seattle',
                        state: 'WA',
                        zip: '98101'
                    },
                    skills: ['Leadership', 'System Design', 'Go', 'Kubernetes', 'DevOps'],
                    projects: [
                        { name: 'Infrastructure V2', role: 'Architect', status: 'In Progress' },
                        { name: 'Security Audit', role: 'Lead', status: 'Planning' },
                        { name: 'API Gateway', role: 'Lead', status: 'Completed' }
                    ],
                    metrics: {
                        tasksCompleted: 312,
                        avgRating: 4.95,
                        efficiency: 97
                    }
                },
                { 
                    id: 5, 
                    name: 'Carlos Rivera', 
                    email: 'carlos@example.com', 
                    role: 'User', 
                    status: 'Active',
                    department: 'Sales',
                    joinDate: '2023-02-14',
                    salary: 85000,
                    address: {
                        street: '555 Beach Blvd',
                        city: 'Miami',
                        state: 'FL',
                        zip: '33139'
                    },
                    skills: ['Salesforce', 'Negotiation', 'Client Relations'],
                    projects: [
                        { name: 'Q1 Sales Drive', role: 'Lead', status: 'Completed' },
                        { name: 'Enterprise Deals', role: 'Contributor', status: 'In Progress' }
                    ],
                    metrics: {
                        tasksCompleted: 98,
                        avgRating: 4.6,
                        efficiency: 89
                    }
                }
            ],
            fieldConfig: {
                name: {
                    component: Typography,
                    props: { weight: 'semibold', color: 'primary' }
                },
                email: {
                    component: Typography,
                    props: { font: 'monospace', color: 'muted' }
                },
                role: {
                    component: Badge,
                    transform: (value) => ({
                        color: value === 'Admin' ? 'error' : value === 'Manager' ? 'warning' : 'default',
                        children: value
                    })
                },
                status: {
                    component: Badge,
                    transform: (value) => ({
                        color: value === 'Active' ? 'success' : 'warning',
                        children: value
                    })
                },
                department: {
                    component: Badge,
                    transform: (value) => ({
                        color: value === 'Engineering' ? 'primary' : value === 'Design' ? 'secondary' : 'tertiary',
                        children: value
                    })
                },
                salary: {
                    component: Typography,
                    transform: (value) => ({
                        weight: 'semibold',
                        color: value >= 100000 ? 'success' : 'default',
                        children: `$${value.toLocaleString()}`
                    })
                }
            },
            variant: 'table',
            size: 'sm',
            sortable: true,
            selector: false,
            flat: false,
            pageSize: 10,
            theme: null,
            genie: createDataRowGenieConfig('click'),
            genieTrigger: 'click'
        },
        propConfigs: {
            size: {
                type: 'select',
                label: 'Component Size',
                group: 'Size',
                options: SMALL_SIZES
            },
            flat: { type: 'boolean', label: 'Flat (no border, shadow or padding)', group: 'Appearance' },
            genieTrigger: {
                type: 'select',
                label: 'Row Genie Trigger',
                group: 'Genie',
                options: ['click', 'contextmenu']
            },
            variant: {
                type: 'select',
                label: 'Display Variant',
                group: 'Layout',
                options: ['table', 'cards', 'list']
            },
            sortable: { type: 'boolean', label: 'Enable Sorting', group: 'Features' },
            selector: { type: 'boolean', label: 'Enable Row Selection', group: 'Features' },
            pageSize: {
                type: 'number',
                label: 'Rows Per Page',
                group: 'Layout',
                min: 1,
                max: 100
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
    description: 'Flexible data display with table, cards, and list variants'
    },

    Editor: {
        component: Editor,
        defaultProps: {
            mode: 'markdown',
            content: '# Hello World\n\nStart editing...',
            placeholder: 'Write something amazing...',
            readOnly: false,
            showToolbar: true,
            toolbarPosition: 'top',
            theme: null,
            filePath: 'example.js',
            diffContent: '# Previous Version\n\nThis version highlights what changed.',
            width: '100%',
            minHeight: '320px'
        },
        propConfigs: {
            mode: {
                type: 'select',
                label: 'Mode',
                group: 'Content',
                options: ['markdown', 'code', 'document'],
                optionLabels: {
                    markdown: 'Markdown (MDX)',
                    code: 'Code (Monaco)',
                    document: 'Document (Rich Text)'
                }
            },
            placeholder: { type: 'text', label: 'Placeholder (markdown, document modes)', group: 'Content' },
            filePath: { type: 'text', label: 'File Path (code mode)', group: 'Content' },
            readOnly: { type: 'boolean', label: 'Read Only', group: 'Behavior' },
            showToolbar: { type: 'boolean', label: 'Show Toolbar (markdown mode)', group: 'Toolbar' },
            toolbarPosition: {
                type: 'select',
                label: 'Toolbar Position (markdown mode)',
                group: 'Toolbar',
                options: ['top', 'none']
            },
            theme: {
                type: 'select',
                label: 'Theme Override (markdown mode)',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            width: {
                type: 'select',
                label: 'Width',
                group: 'Layout',
                options: ['100%', '80%', '640px'],
                optionLabels: {
                    '100%': 'Full Width',
                    '80%': '80%',
                    '640px': '640px'
                }
            },
            minHeight: {
                type: 'select',
                label: 'Minimum Height',
                group: 'Layout',
                options: ['240px', '320px', '480px'],
                optionLabels: {
                    '240px': '240px',
                    '320px': '320px',
                    '480px': '480px'
                }
            },
            height: { type: 'text', label: 'Height', group: 'Layout', placeholder: 'e.g., 400px' },
            maxHeight: { type: 'text', label: 'Max Height (markdown mode)', group: 'Layout', placeholder: 'e.g., 600px' },
            diffContent: { type: 'text', label: 'Diff Content (markdown mode)', group: 'Advanced' }
        },
    description: 'Tri-modal editor: rich Markdown (MDX), code (Monaco), and rich-text document modes'
    },

    Flow: {
        component: Flow,
        defaultProps: {
            nodes: [
                // Backend Services Group (Subflow Container)
                {
                    id: 'backend-group',
                    type: 'group',
                    position: { x: 400, y: 100 },
                    style: { width: 600, height: 450 },
                    data: { 
                        label: 'Backend Services', 
                        color: 'primary',
                        fontSize: 'lg',
                        fontWeight: 'bold'
                    }
                },
                // Entry Point
                {
                    id: 'start',
                    type: 'editable',
                    position: { x: 50, y: 200 },
                    data: { 
                        label: 'Client Request', 
                        shape: 'circle', 
                        color: 'success',
                        fontSize: 'md',
                        fontWeight: 'bold',
                        textAlign: 'center'
                    }
                },
                // Nodes inside Backend Group (positions are relative to group)
                {
                    id: 'gateway',
                    type: 'editable',
                    position: { x: 30, y: 80 },
                    parentId: 'backend-group',
                    extent: 'parent',
                    data: { 
                        label: 'API Gateway', 
                        shape: 'rectangle', 
                        color: 'primary',
                        fontSize: 'md',
                        fontWeight: 'semibold',
                        textAlign: 'center'
                    }
                },
                {
                    id: 'auth',
                    type: 'editable',
                    position: { x: 230, y: 80 },
                    parentId: 'backend-group',
                    extent: 'parent',
                    data: { 
                        label: 'Auth Service', 
                        shape: 'rectangle', 
                        color: 'warning',
                        fontSize: 'sm',
                        fontWeight: 'medium',
                        textAlign: 'center'
                    }
                },
                {
                    id: 'business-logic',
                    type: 'editable',
                    position: { x: 430, y: 80 },
                    parentId: 'backend-group',
                    extent: 'parent',
                    data: { 
                        label: 'Business Logic', 
                        shape: 'rectangle', 
                        color: 'secondary',
                        fontSize: 'sm',
                        fontWeight: 'medium',
                        textAlign: 'center'
                    }
                },
                {
                    id: 'database',
                    type: 'editable',
                    position: { x: 230, y: 280 },
                    parentId: 'backend-group',
                    extent: 'parent',
                    data: { 
                        label: 'Database', 
                        shape: 'cylinder', 
                        color: 'tertiary',
                        fontSize: 'md',
                        fontWeight: 'bold',
                        textAlign: 'center'
                    }
                },
                // External nodes
                {
                    id: 'response',
                    type: 'editable',
                    position: { x: 1150, y: 200 },
                    data: { 
                        label: 'Response', 
                        shape: 'circle', 
                        color: 'success',
                        fontSize: 'md',
                        fontWeight: 'bold',
                        textAlign: 'center'
                    }
                }
            ],
            edges: [
                // External to group
                { 
                    id: 'e-start-gateway', 
                    source: 'start', 
                    target: 'gateway',
                    sourceHandle: 'right-source',
                    targetHandle: 'left-target',
                    label: 'HTTP Request',
                    type: 'default', 
                    animated: true,
                    data: { color: 'primary' },
                    markerEnd: { type: 'arrowclosed' }
                },
                // Internal group connections
                { 
                    id: 'e-gateway-auth', 
                    source: 'gateway', 
                    target: 'auth',
                    sourceHandle: 'right-source',
                    targetHandle: 'left-target',
                    type: 'default', 
                    animated: true,
                    data: { color: 'primary' },
                    markerEnd: { type: 'arrowclosed' }
                },
                { 
                    id: 'e-auth-logic', 
                    source: 'auth', 
                    target: 'business-logic',
                    sourceHandle: 'right-source',
                    targetHandle: 'left-target',
                    type: 'default', 
                    animated: true,
                    data: { color: 'success' },
                    markerEnd: { type: 'arrowclosed' }
                },
                { 
                    id: 'e-logic-db', 
                    source: 'business-logic', 
                    target: 'database',
                    sourceHandle: 'bottom-source',
                    targetHandle: 'top-target',
                    label: 'Query',
                    type: 'default', 
                    animated: true,
                    data: { color: 'secondary' },
                    markerEnd: { type: 'arrowclosed' }
                },
                { 
                    id: 'e-db-logic', 
                    source: 'database', 
                    target: 'business-logic',
                    sourceHandle: 'right-source',
                    targetHandle: 'bottom-target',
                    label: 'Data',
                    type: 'default', 
                    animated: true,
                    data: { color: 'tertiary' },
                    markerEnd: { type: 'arrowclosed' }
                },
                // Group to external
                { 
                    id: 'e-logic-response', 
                    source: 'business-logic', 
                    target: 'response',
                    sourceHandle: 'right-source',
                    targetHandle: 'left-target',
                    label: 'Success',
                    type: 'default', 
                    animated: true,
                    data: { color: 'success' },
                    markerEnd: { type: 'arrowclosed' }
                }
            ],
            size: 'md',
            fitView: true,
            draggable: true,
            connectable: true,
            deletable: true,
            zoomable: true,
            pannable: false,
            selectable: true,
            enableNodeCreation: false,
            nodeCreationKey: 'ctrl',
            defaultNodeData: {
                label: 'New Node',
                color: 'primary',
                shape: 'rectangle'
            },
            controls: true,
            minimap: false,
            background: true,
            backgroundVariant: 'dots',
            backgroundGap: 12,
            backgroundSize: 2,
            toolbar: true,
            readOnly: false,
            theme: null,
            width: '100%'
        },
        propConfigs: {
            size: {
                type: 'select',
                label: 'Height Size',
                group: 'Layout',
                options: STANDARD_SIZES
            },
            fitView: { type: 'boolean', label: 'Fit View', group: 'Viewport' },
            draggable: { type: 'boolean', label: 'Draggable Nodes', group: 'Interaction' },
            connectable: { type: 'boolean', label: 'Connectable Nodes', group: 'Interaction' },
            deletable: { type: 'boolean', label: 'Deletable Elements', group: 'Interaction' },
            zoomable: { type: 'boolean', label: 'Enable Zoom', group: 'Interaction' },
            pannable: { type: 'boolean', label: 'Enable Panning', group: 'Interaction' },
            selectable: { type: 'boolean', label: 'Selectable Elements', group: 'Interaction' },
            enableNodeCreation: { type: 'boolean', label: 'Enable Node Creation', group: 'Interaction' },
            nodeCreationKey: {
                type: 'select',
                label: 'Node Creation Key',
                group: 'Interaction',
                options: ['ctrl', 'alt', 'none'],
                optionLabels: {
                    'ctrl': 'Ctrl/Cmd + Click',
                    'alt': 'Alt + Click',
                    'none': 'Click Only'
                }
            },
            readOnly: { type: 'boolean', label: 'Read Only', group: 'Interaction' },
            toolbar: { type: 'boolean', label: 'Show Toolbar', group: 'UI Elements' },
            controls: { type: 'boolean', label: 'Show Zoom Controls (toolbar off)', group: 'UI Elements' },
            minimap: { type: 'boolean', label: 'Show Minimap', group: 'UI Elements' },
            background: { type: 'boolean', label: 'Show Background', group: 'UI Elements' },
            backgroundVariant: {
                type: 'select',
                label: 'Background Pattern',
                group: 'UI Elements',
                options: ['dots', 'lines', 'cross']
            },
            backgroundGap: { type: 'number', label: 'Background Gap (px)', group: 'UI Elements', min: 4, max: 60 },
            backgroundSize: { type: 'number', label: 'Background Dot Size (px)', group: 'UI Elements', min: 1, max: 10 },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            width: {
                type: 'select',
                label: 'Container Width',
                group: 'Layout',
                options: ['100%', '80%', '600px', '800px'],
                optionLabels: {
                    '100%': 'Full Width',
                    '80%': '80%',
                    '600px': '600px',
                    '800px': '800px'
                }
            }
        },
        description: 'Interactive flow diagrams with React Flow - draggable, zoomable, connectable nodes. Features:\n\n• Right-click nodes to edit: label, color, shape, type, font size/weight/align\n• Right-click edges to customize: type, color, width, animation, labels\n• Double-click nodes for quick label editing\n• Create subflows: Right-click a node → Set "Node Type" to "Group (Subflow)" → Then assign other nodes as children by selecting a parent in their menu\n• Ctrl+Click to add new nodes (when enabled)\n• Drag nodes to reposition, connect handles to create edges\n\nSubflow Demo: The "Backend Services" group contains Auth, API Gateway, Business Logic, and Database nodes. Child nodes are constrained within parent bounds and can be edited independently.'
    },

    FloatingActionButton: {
        component: FloatingActionButton,
        defaultProps: {
            icon: 'FiPlus',
            variant: 'primary',
            size: 'md',
            position: 'bottom-right',
            disabled: false,
            draggable: false,
            badge: null,
            badgeColor: 'error',
            snapToEdges: true,
            snapThreshold: 100,
            edgePadding: 16,
            parentType: 'auto',
            theme: null,
            genie: createFabGenieConfig('click'),
            genieTrigger: 'click',
            helpers: false,
            actionsDirection: 'auto'
        },
        propConfigs: {
            icon: { 
                type: 'text', 
                label: 'Icon Name', 
                group: 'Content',
                placeholder: 'e.g., FiPlus, FiEdit, FiSettings, FiHeart, FiMail'
            },
            variant: {
                type: 'select',
                label: 'Variant',
                group: 'Appearance',
                options: FAB_VARIANTS
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: FAB_SIZES
            },
            position: {
                type: 'select',
                label: 'Position',
                group: 'Layout',
                options: FAB_POSITIONS
            },
            disabled: { type: 'boolean', label: 'Disabled', group: 'State' },
            draggable: { type: 'boolean', label: 'Draggable', group: 'Behavior' },
            badge: {
                type: 'text',
                label: 'Badge Text',
                group: 'Content',
                placeholder: 'e.g., 5, New, ! (up to 10 characters)'
            },
            badgeColor: {
                type: 'select',
                label: 'Badge Color',
                group: 'Appearance',
                options: BADGE_COLORS
            },
            snapToEdges: { type: 'boolean', label: 'Snap To Edges', group: 'Behavior' },
            snapThreshold: { type: 'number', label: 'Snap Threshold (px)', group: 'Behavior', min: 10, max: 300 },
            edgePadding: { type: 'number', label: 'Edge Padding (px)', group: 'Behavior', min: 0, max: 100 },
            parentType: {
                type: 'select',
                label: 'Parent Type',
                group: 'Layout',
                options: FAB_PARENT_TYPES
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            genieTrigger: {
                type: 'select',
                label: 'Genie Trigger',
                group: 'Genie',
                options: ['click', 'hover', 'contextmenu']
            },
            helpers: { type: 'boolean', label: 'Helper buttons (actions)', group: 'Helpers' },
            actionsDirection: { type: 'select', label: 'Helpers unfold', group: 'Helpers', options: ['auto', 'up', 'down', 'left', 'right'] }
        },
    description: 'Floating action button with fixed positioning and drag support; with actions, helper buttons unfold from it'
    },

    Genie: {
        component: Genie,
        defaultProps: {
            visible: false,
            variant: 'popover',
            animation: 'scale',
            backdrop: false,
            closeOnClickOutside: false,
            closeOnEscape: true,
            autoClose: null,
            shadow: true,
            layout: 'flex-column',
            columns: 1,
            gap: 'sm',
            padding: 'md',
            align: 'start',
            justify: 'start',
            width: '240px',
            height: null,
            backgroundColor: null,
            borderColor: null,
            borderStyle: 'solid',
            theme: null,
            resizable: true
        },
        propConfigs: {
            visible: { type: 'boolean', label: 'Visible', group: 'State' },
            resizable: { type: 'boolean', label: 'Resizable card (drag its borders)', group: 'Resizing' },
            variant: {
                type: 'select',
                label: 'Variant',
                group: 'Appearance',
                options: ['default', 'tooltip', 'popover', 'menu', 'dropdown', 'modal', 'notification']
            },
            animation: {
                type: 'select',
                label: 'Animation',
                group: 'Appearance',
                options: ['scale', 'slide-up', 'slide-down', 'fade']
            },
            backdrop: { type: 'boolean', label: 'Backdrop (click it to close)', group: 'Appearance' },
            shadow: { type: 'boolean', label: 'Drop Shadow', group: 'Appearance' },
            backgroundColor: {
                type: 'select',
                label: 'Background Variant',
                group: 'Appearance',
                options: [null, 'transparent', 'surface', 'background', 'primary', 'secondary', 'tertiary'],
                optionLabels: { null: 'Theme Default' }
            },
            borderColor: {
                type: 'select',
                label: 'Outline Color',
                group: 'Appearance',
                options: [null, 'primary', 'secondary', 'tertiary'],
                optionLabels: { null: 'Theme Default' }
            },
            borderStyle: {
                type: 'select',
                label: 'Outline Style',
                group: 'Appearance',
                options: ['solid', 'dashed', 'dotted']
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            },
            closeOnClickOutside: { type: 'boolean', label: 'Close On Click Outside', group: 'Behavior' },
            closeOnEscape: { type: 'boolean', label: 'Close On Escape', group: 'Behavior' },
            autoClose: { type: 'number', label: 'Auto Close After (ms, 0 = never)', group: 'Behavior', min: 0, max: 30000, step: 500 },
            layout: {
                type: 'select',
                label: 'Layout Type',
                group: 'Layout',
                options: COMMON_LAYOUTS
            },
            columns: {
                type: 'select',
                label: 'Columns (grid and multicolumn)',
                group: 'Layout',
                options: COLUMN_OPTIONS
            },
            align: {
                type: 'select',
                label: 'Align Items',
                group: 'Layout',
                options: ALIGN_OPTIONS
            },
            justify: {
                type: 'select',
                label: 'Justify Content',
                group: 'Layout',
                options: FLEX_JUSTIFY_OPTIONS
            },
            gap: {
                type: 'select',
                label: 'Gap',
                group: 'Spacing',
                options: LAYOUT_GAPS
            },
            padding: {
                type: 'select',
                label: 'Padding',
                group: 'Spacing',
                options: COMMON_PADDING
            },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 240px, 50vw' },
            height: { type: 'text', label: 'Height', group: 'Size', placeholder: 'e.g., 200px, 40vh' }
        },
        description: 'Floating card above all other elements, opened here from a button; components open one through their genie prop'
    },

    Image: {
        component: Image,
        defaultProps: {
            src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
            alt: 'Demo landscape image',
            editable: true,
            size: 'md',
            fit: 'contain',
            controlsPlacement: 'bottom-right',
            allowDownload: true,
            fileName: 'edited-image',
            outputFormat: 'image/png',
            outputQuality: 0.92,
            theme: null
        },
        propConfigs: {
            src: {
                type: 'select',
                label: 'Image Source',
                group: 'Content',
                options: [
                    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&h=600&fit=crop'
                ],
                optionLabels: {
                    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop': 'Mountain Landscape',
                    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop': 'Forest Scene',
                    'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=600&fit=crop': 'Beach Sunset',
                    'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&h=600&fit=crop': 'Desert Vista'
                }
            },
            alt: { type: 'text', label: 'Alt Text', group: 'Content' },
            width: { type: 'text', label: 'Width', group: 'Size', placeholder: 'e.g., 320px, 100%' },
            height: { type: 'text', label: 'Height', group: 'Size', placeholder: 'e.g., 240px' },
            editable: { type: 'boolean', label: 'Editable', group: 'Behavior' },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Size',
                options: [null, 'xs', 'sm', 'md', 'lg', 'xl', 'full'],
                optionLabels: { null: 'Natural Size', xs: 'XS', sm: 'SM', md: 'MD', lg: 'LG', xl: 'XL', full: 'Full Width' }
            },
            fit: {
                type: 'select',
                label: 'Object Fit',
                group: 'Appearance',
                options: ['contain', 'cover', 'fill', 'none', 'scale-down']
            },
            controlsPlacement: {
                type: 'select',
                label: 'Controls Placement',
                group: 'Layout',
                options: FAB_POSITIONS
            },
            allowDownload: { type: 'boolean', label: 'Allow Download', group: 'Behavior' },
            fileName: { type: 'text', label: 'Download File Name', group: 'Behavior' },
            outputFormat: {
                type: 'select',
                label: 'Output Format',
                group: 'Behavior',
                options: ['image/png', 'image/jpeg', 'image/webp']
            },
            outputQuality: { type: 'number', label: 'Output Quality', group: 'Behavior', min: 0.1, max: 1, step: 0.1 },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Enhanced image component with CSS-based editing (rotation, filters, transforms, crop)'
    },

    Video: {
        component: Video,
        defaultProps: {
            src: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
            poster: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=1200&auto=format&fit=crop',
            autoPlay: false,
            loop: false,
            muted: false,
            volume: 0.8,
            playbackRate: 1,
            controls: true,
            aspectRatio: '16/9',
            width: '100%',
            color: 'default',
            theme: null
        },
        propConfigs: {
            src: {
                type: 'text',
                label: 'Video Source URL',
                group: 'Content',
                placeholder: 'https://example.com/video.mp4'
            },
            poster: {
                type: 'text',
                label: 'Poster Image URL',
                group: 'Content',
                placeholder: 'Optional poster image shown before playback'
            },
            autoPlay: { type: 'boolean', label: 'Autoplay', group: 'Playback' },
            loop: { type: 'boolean', label: 'Loop', group: 'Playback' },
            muted: { type: 'boolean', label: 'Muted', group: 'Playback' },
            volume: {
                type: 'number',
                label: 'Initial Volume',
                group: 'Playback',
                min: 0,
                max: 1,
                step: 0.05
            },
            playbackRate: {
                type: 'number',
                label: 'Playback Rate',
                group: 'Playback',
                min: 0.25,
                max: 4,
                step: 0.25
            },
            controls: { type: 'boolean', label: 'Show Controls', group: 'Playback' },
            aspectRatio: {
                type: 'select',
                label: 'Aspect Ratio',
                group: 'Layout',
                options: ['21/9', '16/9', '4/3', '1/1', '9/16'],
                optionLabels: {
                    '21/9': '21:9 Wide',
                    '16/9': '16:9 Standard',
                    '4/3': '4:3 Classic',
                    '1/1': 'Square',
                    '9/16': '9:16 Portrait'
                }
            },
            width: {
                type: 'select',
                label: 'Width',
                group: 'Layout',
                options: ['100%', '80%', '640px', '960px']
            },
            color: {
                type: 'select',
                label: 'Control Bar Color',
                group: 'Appearance',
                options: ['default', 'primary', 'secondary', 'tertiary'],
                optionLabels: {
                    'default': 'Default (Surface)',
                    'primary': 'Primary',
                    'secondary': 'Secondary',
                    'tertiary': 'Tertiary'
                }
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Slim horizontal video player with hover-revealed controls and color variants'
    },

    Audio: {
        component: Audio,
        defaultProps: {
            src: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3',
            title: 'Lofi Study',
            artist: 'FASSounds',
            album: 'Chill Beats Vol. 1',
            cover: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&auto=format&fit=crop&q=80',
            autoPlay: false,
            loop: false,
            muted: false,
            initialVolume: 0.8,
            editable: false,
            color: 'default',
            size: 'md',
            theme: null
        },
        propConfigs: {
            src: {
                type: 'text',
                label: 'Audio Source URL',
                group: 'Content',
                placeholder: 'https://example.com/audio.mp3'
            },
            title: {
                type: 'text',
                label: 'Track Title',
                group: 'Content',
                placeholder: 'Enter track title'
            },
            artist: {
                type: 'text',
                label: 'Artist Name',
                group: 'Content',
                placeholder: 'Enter artist name'
            },
            album: {
                type: 'text',
                label: 'Album Name',
                group: 'Content',
                placeholder: 'Enter album name'
            },
            cover: {
                type: 'text',
                label: 'Cover Image URL',
                group: 'Content',
                placeholder: 'Album or track cover image'
            },
            editable: { type: 'boolean', label: 'Editable (Edit button for track details)', group: 'Content' },
            autoPlay: { type: 'boolean', label: 'Autoplay', group: 'Playback' },
            loop: { type: 'boolean', label: 'Loop', group: 'Playback' },
            muted: { type: 'boolean', label: 'Muted', group: 'Playback' },
            initialVolume: {
                type: 'number',
                label: 'Initial Volume',
                group: 'Playback',
                min: 0,
                max: 1,
                step: 0.05
            },
            size: {
                type: 'select',
                label: 'Size',
                group: 'Appearance',
                options: ['xs', 'sm', 'md', 'lg', 'xl'],
                optionLabels: {
                    'xs': 'XS (100px)',
                    'sm': 'Small (120px)',
                    'md': 'Medium (160px)',
                    'lg': 'Large (200px)',
                    'xl': 'XL (240px)'
                }
            },
            color: {
                type: 'select',
                label: 'Color Variant',
                group: 'Appearance',
                options: ['default', 'primary', 'secondary', 'tertiary'],
                optionLabels: {
                    'default': 'Default',
                    'primary': 'Primary',
                    'secondary': 'Secondary',
                    'tertiary': 'Tertiary'
                }
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Spinning disc audio player with minimalist design and centered controls'
    },

    Model3D: {
        component: Model3D,
        defaultProps: {
            src: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb',
            alt: '3D Model Viewer',
            controls: true,
            autoRotate: false,
            autoRotateSpeed: 1,
            width: '100%',
            height: '500px',
            aspectRatio: null,
            backgroundColor: null,
            environment: 'studio',
            showGrid: false,
            showShadows: true,
            cameraFov: 50,
            theme: null
        },
        propConfigs: {
            src: {
                type: 'text',
                label: '3D Model URL',
                group: 'Content',
                placeholder: 'https://example.com/model.glb'
            },
            format: {
                type: 'text',
                label: 'Format Override',
                group: 'Content',
                placeholder: 'e.g., glb, obj, stl (when the URL has no extension)'
            },
            alt: { type: 'text', label: 'Alt Text', group: 'Content' },
            controls: {
                type: 'boolean',
                label: 'Orbit Controls',
                group: 'Interaction'
            },
            autoRotate: {
                type: 'boolean',
                label: 'Auto Rotate',
                group: 'Interaction'
            },
            autoRotateSpeed: {
                type: 'number',
                label: 'Rotation Speed',
                group: 'Interaction',
                min: 0.1,
                max: 5,
                step: 0.1
            },
            width: {
                type: 'select',
                label: 'Width',
                group: 'Layout',
                options: ['100%', '80%', '600px', '800px']
            },
            height: {
                type: 'select',
                label: 'Height',
                group: 'Layout',
                options: ['400px', '500px', '600px', '800px']
            },
            aspectRatio: {
                type: 'select',
                label: 'Aspect Ratio',
                group: 'Layout',
                options: [null, '16/9', '4/3', '1/1'],
                optionLabels: {
                    'null': 'None (use height)',
                    '16/9': '16:9',
                    '4/3': '4:3',
                    '1/1': 'Square'
                }
            },
            backgroundColor: {
                type: 'select',
                label: 'Background Color',
                group: 'Appearance',
                options: [null, 'transparent', 'background', 'surface', 'primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
                optionLabels: {
                    'null': 'Theme Default',
                    'transparent': 'Transparent',
                    'background': 'Background',
                    'surface': 'Surface',
                    'primary': 'Primary',
                    'secondary': 'Secondary',
                    'tertiary': 'Tertiary',
                    'success': 'Success',
                    'warning': 'Warning',
                    'error': 'Error',
                    'neutral': 'Neutral'
                }
            },
            environment: {
                type: 'select',
                label: 'Lighting Environment',
                group: 'Appearance',
                options: ['studio', 'sunset', 'dawn', 'night', 'warehouse', 'forest', 'apartment', 'city', 'park', 'lobby'],
                optionLabels: {
                    'studio': 'Studio (Neutral)',
                    'sunset': 'Sunset (Warm)',
                    'dawn': 'Dawn (Cool)',
                    'night': 'Night (Dark)',
                    'warehouse': 'Warehouse (Industrial)',
                    'forest': 'Forest (Natural)',
                    'apartment': 'Apartment (Interior)',
                    'city': 'City (Urban)',
                    'park': 'Park (Outdoor)',
                    'lobby': 'Lobby (Bright)'
                }
            },
            showGrid: {
                type: 'boolean',
                label: 'Show Ground Grid',
                group: 'Appearance'
            },
            showShadows: {
                type: 'boolean',
                label: 'Show Contact Shadows',
                group: 'Appearance'
            },
            cameraFov: {
                type: 'number',
                label: 'Camera FOV',
                group: 'Camera',
                min: 20,
                max: 100,
                step: 5
            },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Interactive 3D model viewer with orbit controls, multiple lighting presets, and auto-rotation'
    },

    PdfViewer: {
        component: PdfViewer,
        defaultProps: {
            blob: createSamplePdf(),
            fileName: 'sample.pdf',
            readOnly: false,
            compact: false,
            color: 'primary',
            width: '100%',
            height: '520px'
        },
        propConfigs: {
            fileName: { type: 'text', label: 'File Name', group: 'Content' },
            readOnly: { type: 'boolean', label: 'Read Only (no annotation tools)', group: 'Behavior' },
            compact: { type: 'boolean', label: 'Compact Page Navigation', group: 'Appearance' },
            color: {
                type: 'select',
                label: 'Active Tool Badge Color',
                group: 'Appearance',
                options: BADGE_COLORS
            },
            width: {
                type: 'select',
                label: 'Width',
                group: 'Layout',
                options: ['100%', '80%', '640px']
            },
            height: {
                type: 'select',
                label: 'Height',
                group: 'Layout',
                options: ['400px', '520px', '640px', '800px']
            }
        },
        description: 'PDF viewer with zoom, page navigation and annotation tools; saving writes the annotated PDF back into the demo'
    },

    Frame: {
        component: Frame,
        defaultProps: {
            html: SAMPLE_FRAME_HTML,
            title: 'Sample page',
            width: '100%',
            height: '320px',
            fit: false,
            dressed: false,
            bordered: true,
            themed: true,
            theme: null
        },
        propConfigs: {
            html: { type: 'text', label: 'Page HTML', group: 'Content' },
            title: { type: 'text', label: 'Frame Title', group: 'Content' },
            fit: { type: 'boolean', label: 'Fit Height To Page', group: 'Layout' },
            width: {
                type: 'select',
                label: 'Width',
                group: 'Layout',
                options: ['100%', '80%', '480px']
            },
            height: {
                type: 'select',
                label: 'Height (ignored when fitting)',
                group: 'Layout',
                options: ['160px', '320px', '480px']
            },
            maxHeight: { type: 'text', label: 'Max Height (when fitting)', group: 'Layout', placeholder: 'e.g., 300px' },
            themed: { type: 'boolean', label: 'Pass App Theme To Page', group: 'Appearance' },
            dressed: { type: 'boolean', label: 'Dress Buttons In App Style', group: 'Appearance' },
            bordered: { type: 'boolean', label: 'Bordered', group: 'Appearance' },
            theme: {
                type: 'select',
                label: 'Theme Override',
                group: 'Appearance',
                options: THEME_OVERRIDES,
                optionLabels: THEME_OPTION_LABELS
            }
        },
        description: 'Sealed frame that runs a web page given as text, with no network and no access to the app'
    },

    Slides: {
        component: Slides,
        defaultProps: {
            blob: null,
            fileName: 'slides.pptx',
            compact: false,
            width: '100%',
            height: '480px'
        },
        propConfigs: {
            fileName: { type: 'text', label: 'File Name', group: 'Content' },
            compact: { type: 'boolean', label: 'Compact', group: 'Appearance' },
            width: {
                type: 'select',
                label: 'Width',
                group: 'Layout',
                options: ['100%', '80%', '640px']
            },
            height: {
                type: 'select',
                label: 'Height',
                group: 'Layout',
                options: ['320px', '480px', '640px']
            }
        },
        description: 'PowerPoint viewer, one slide at a time; choose a .pptx file in the demo area to show it'
    },

    Sheet: {
        component: Sheet,
        defaultProps: {
            text: SAMPLE_SHEET_CSV,
            fileName: 'inventory.csv',
            view: 'grid',
            editable: false,
            compact: false,
            width: '100%',
            height: '420px'
        },
        propConfigs: {
            fileName: { type: 'text', label: 'File Name (.csv or .tsv)', group: 'Content' },
            view: {
                type: 'select',
                label: 'View',
                group: 'Layout',
                options: ['grid', 'data'],
                optionLabels: { grid: 'Grid', data: 'Data (records)' }
            },
            editable: { type: 'boolean', label: 'Editable', group: 'Behavior' },
            compact: { type: 'boolean', label: 'Compact', group: 'Appearance' },
            width: {
                type: 'select',
                label: 'Width',
                group: 'Layout',
                options: ['100%', '80%', '640px']
            },
            height: {
                type: 'select',
                label: 'Height',
                group: 'Layout',
                options: ['320px', '420px', '560px']
            }
        },
        description: 'Spreadsheet viewer and editor for CSV text and spreadsheet files'
    },
};
const DEFAULT_COMPONENT = Object.keys(COMPONENT_METADATA)[0];

const cloneDefaultPropsForComponent = (componentName) => {
    const metadata = COMPONENT_METADATA[componentName];
    if (!metadata?.defaultProps) {
        return {};
    }

    return { ...metadata.defaultProps };
};

const generateJSXPreview = (componentName, props = {}) => {
    if (!componentName) {
        return '';
    }

    // Extract complex props that need special handling
    // We'll add genie props back in a readable format
    const { 
        children, 
        genie, 
        getNodeGenie, 
        data, 
        options, 
        expandedNodes, 
        selectedNodes, 
        content, 
        diffContent, 
        fieldConfig, 
        genieTrigger, 
        onGenieShow, 
        onGenieHide, 
        nodes, 
        edges, 
        innerWidth,
        innerHeight,
        blob,
        html,
        text,
        ...restProps
    } = props;
    
    // Create a mutable copy of props to display
    const displayProps = { ...restProps };

    const { actions: pageActions, brand: pageBrand } = restProps;
    if (componentName === 'Page') {
        delete displayProps.actions;
        delete displayProps.brand;
    }

    // Special handling for Button icon props which are not native to Button but used in demo
    if (componentName === 'Button') {
        delete displayProps.icon;
        delete displayProps.iconPosition;
    }

    // Generate JSX props with proper formatting
    const propStrings = Object.entries(displayProps)
        .filter(([_, value]) => value !== null && value !== undefined && value !== '')
        .map(([key, value]) => {
            if (typeof value === 'boolean') {
                return value ? key : `${key}={false}`;
            }
            if (typeof value === 'string') {
                return `${key}="${value}"`;
            }
            if (typeof value === 'number') {
                return `${key}={${value}}`;
            }
            return `${key}={${JSON.stringify(value)}}`;
        });
    
    // Add options for Select
    if (componentName === 'Select' && options) {
        const optionsPreview = JSON.stringify(options, null, 2).split('\n').join('\n  ');
        propStrings.push(`options={${optionsPreview}}`);
    }

    // Add content and diffContent for Editor
    if (componentName === 'Editor') {
        if (content) propStrings.push(`content={${JSON.stringify(content)}}`);
        if (diffContent) propStrings.push(`diffContent={${JSON.stringify(diffContent)}}`);
    }

    if (blob) propStrings.push('blob={fileBlob}');
    if (html) propStrings.push(`html={${JSON.stringify(html)}}`);
    if (text) propStrings.push(`text={${JSON.stringify(text)}}`);

    if (componentName === 'Page') {
        if (pageActions) propStrings.push('actions={<Button size="sm" color="secondary" variant="solid"><Icon name="FiPlus" />Add item</Button>}');
        if (pageBrand) propStrings.push('brand={<Typography size="md" weight="bold" font="secondary">App Base</Typography>}');
    }

    if (componentName === 'Genie') {
        propStrings.push('triggerRef={triggerRef}', 'onClose={() => setVisible(false)}');
    }

    // Add nodes and edges for Flow
    if (componentName === 'Flow') {
        if (nodes) {
             // Abbreviate nodes if too many
             const nodesPreview = nodes.length > 2 
                ? `[\n    ${JSON.stringify(nodes[0], null, 2).split('\n').join('\n    ')},\n    // ... ${nodes.length - 1} more nodes\n  ]`
                : JSON.stringify(nodes, null, 2).split('\n').join('\n  ');
             propStrings.push(`nodes={${nodesPreview}}`);
        }
        if (edges) {
             const edgesPreview = edges.length > 2
                ? `[\n    ${JSON.stringify(edges[0], null, 2).split('\n').join('\n    ')},\n    // ... ${edges.length - 1} more edges\n  ]`
                : JSON.stringify(edges, null, 2).split('\n').join('\n  ');
             propStrings.push(`edges={${edgesPreview}}`);
        }
    }

    // Add genie props if present (show in readable format)
    if (genie && typeof genie === 'object') {
        propStrings.push(`genie={{
    trigger: '${genie.trigger || genieTrigger || 'click'}',
    variant: '${genie.variant || 'popover'}',
    position: '${genie.position || 'auto'}',
    content: (props) => <YourGenieContent {...props} />
  }}`);
    } else if (genieTrigger) {
        propStrings.push(`genieTrigger="${genieTrigger}"`);
    }
    
    // Add getNodeGenie for TreeView
    if (getNodeGenie && typeof getNodeGenie === 'function') {
        const actualTrigger = genieTrigger || 'click';
        propStrings.push(`getNodeGenie={(node) => ({
    trigger: '${actualTrigger}',
    variant: 'popover',
    content: (props) => <YourGenieContent node={node} {...props} />
  })}`);
    }
    
    let childrenText = typeof children === 'string' ? children : '';

    if (componentName === 'Genie') {
        childrenText = '<YourContent />';
    }

    // Special case: Button with icons
    if (componentName === 'Button' && (props.icon || childrenText)) {
        const iconElement = props.icon ? `<Icon name="${props.icon}" />` : '';
        const iconPos = props.iconPosition || 'left';
        
        if (props.icon) {
            if (iconPos === 'left') {
                childrenText = iconElement ? `${iconElement} ${childrenText}` : childrenText;
            } else {
                childrenText = iconElement ? `${childrenText} ${iconElement}` : childrenText;
            }
        }
    }
    
    // Special case: Data component - show abbreviated data and fieldConfig
    if (componentName === 'Data') {
        const complexProps = [];
        
        // Add data prop with abbreviated content
        if (data && Array.isArray(data) && data.length > 0) {
            const dataPreview = data.length <= 2 
                ? JSON.stringify(data, null, 2)
                : `[\n    ${JSON.stringify(data[0], null, 2).split('\n').join('\n    ')},\n    // ... ${data.length - 1} more items\n  ]`;
            complexProps.push(`  data={${dataPreview.split('\n').join('\n    ')}}`);
        }
        
        // Add fieldConfig prop with abbreviated content
        if (fieldConfig && Object.keys(fieldConfig).length > 0) {
            const fields = Object.keys(fieldConfig);
            const fieldConfigPreview = `{\n    ${fields.slice(0, 2).map(field => {
                const config = fieldConfig[field];
                if (config.transform) {
                    return `${field}: {\n      component: ${config.component.name},\n      transform: (value) => ({ /* styling logic */ })\n    }`;
                }
                return `${field}: {\n      component: ${config.component.name},\n      props: ${JSON.stringify(config.props)}\n    }`;
            }).join(',\n    ')}${fields.length > 2 ? `,\n    // ... ${fields.length - 2} more fields` : ''}\n  }`;
            complexProps.push(`  fieldConfig={${fieldConfigPreview.split('\n').join('\n    ')}}`);
        }
        
        // Combine all props
        const allProps = [...complexProps, ...propStrings.map(prop => `  ${prop}`)].join('\n');
        
        if (complexProps.length === 0 && propStrings.length === 0) {
            return `<Data />`;
        }
        
        return `<Data\n${allProps}\n/>`;
    }
    
    // Special case: TreeView - show abbreviated data prop
    if (componentName === 'TreeView') {
        const complexProps = [];
        
        // Add data prop with abbreviated content
        if (data && typeof data === 'object') {
            const topLevelKeys = Object.keys(data);
            const firstKey = topLevelKeys[0];
            const firstNode = data[firstKey];
            
            // Show first node structure with children abbreviated
            const dataPreview = `{\n    ${firstKey}: {\n      type: "${firstNode.type}",\n      item: { /* node metadata */ },\n      children: { /* nested nodes */ }\n    }${topLevelKeys.length > 1 ? `,\n    // ... ${topLevelKeys.length - 1} more nodes` : ''}\n  }`;
            complexProps.push(`  data={${dataPreview.split('\n').join('\n    ')}}`);
        }
        
        // Combine all props
        const allProps = [...complexProps, ...propStrings.map(prop => `  ${prop}`)].join('\n');
        
        if (complexProps.length === 0 && propStrings.length === 0) {
            return `<TreeView />`;
        }
        
        return `<TreeView\n${allProps}\n/>`;
    }
    
    // Special case: ButtonGroup always shows nested buttons
    if (componentName === 'ButtonGroup') {
        const buttonGroupChildren = `  <Button color="primary">Option 1</Button>
  <Button color="secondary">Option 2</Button>
  <Button color="tertiary">Option 3</Button>`;
        
        if (propStrings.length === 0) {
            return `<ButtonGroup>\n${buttonGroupChildren}\n</ButtonGroup>`;
        }
        if (propStrings.length === 1) {
            return `<ButtonGroup ${propStrings[0]}>\n${buttonGroupChildren}\n</ButtonGroup>`;
        }
        const propsFormatted = propStrings.map(prop => `  ${prop}`).join('\n');
        return `<ButtonGroup\n${propsFormatted}\n>\n${buttonGroupChildren}\n</ButtonGroup>`;
    }
    
    // Standard formatting for all other components
    if (propStrings.length === 0) {
        return childrenText 
            ? `<${componentName}>${childrenText}</${componentName}>`
            : `<${componentName} />`;
    }
    
    if (propStrings.length === 1) {
        const propsLine = propStrings[0];
        return childrenText
            ? `<${componentName} ${propsLine}>${childrenText}</${componentName}>`
            : `<${componentName} ${propsLine} />`;
    }
    
    // Multiple props - format on separate lines
    const propsFormatted = propStrings.map(prop => `  ${prop}`).join('\n');
    
    if (childrenText) {
        return `<${componentName}
${propsFormatted}
>
  ${childrenText}
</${componentName}>`;
    }
    
    return `<${componentName}
${propsFormatted}
/>`;
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

const ComponentDemoRefactoredNew = () => {
    const { currentTheme, mode, setMode, switchTheme, availableThemes, themes } = useTheme();
    
    // State management
    const [selectedComponent, setSelectedComponent] = useState(DEFAULT_COMPONENT);
    const [componentProps, setComponentProps] = useState(() => cloneDefaultPropsForComponent(DEFAULT_COMPONENT));
    const [pageProps, setPageProps] = useState(() => cloneDefaultPropsForComponent('Page'));
    const chosenPageProps = selectedComponent === 'Page' ? componentProps : pageProps;
    const activePageProps = {
        ...chosenPageProps,
        actions: chosenPageProps.actions ? <Button size="sm" color="secondary" variant="solid"><Icon name="FiPlus" />Add item</Button> : null,
        brand: chosenPageProps.brand ? <Typography size="md" weight="bold" font="secondary">App Base</Typography> : null
    };
    const genieTriggerRef = useRef(null);

    const jsxPreview = useMemo(
        () => generateJSXPreview(selectedComponent, componentProps),
        [selectedComponent, componentProps]
    );


    // Handle prop change from controls
    const handlePropChange = (propName, value) => {
        setComponentProps(prev => {
            const updated = {
                ...prev,
                [propName]: value
            };
            
            // If genieTrigger changes, rebuild the genie object with new trigger
            if (propName === 'genieTrigger') {
                switch (selectedComponent) {
                    case 'Button':
                        if (prev.genie) updated.genie = createButtonGenieConfig(value);
                        break;
                    case 'Card':
                        if (prev.genie) updated.genie = createCardGenieConfig(value);
                        break;
                    case 'Container':
                        if (prev.genie) updated.genie = createContainerGenieConfig(value);
                        break;
                    case 'Data':
                        if (prev.genie) updated.genie = createDataRowGenieConfig(value);
                        break;
                    case 'FloatingActionButton':
                        if (prev.genie) updated.genie = createFabGenieConfig(value);
                        break;
                    case 'TreeView':
                        // TreeView uses getNodeGenie, which receives trigger from the function
                        updated.getNodeGenie = (node) => ({
                            trigger: value,
                            variant: 'popover',
                            position: 'auto',
                            content: () => (
                                <Container layout="flex-column" gap="xs" padding="sm" width="220px">
                                    <Typography size="sm" weight="semibold">{node.label}</Typography>
                                    <Button size="sm" variant="ghost">
                                        <Icon name="FiEye" size="sm" /> View
                                    </Button>
                                </Container>
                            )
                        });
                        break;
                }
            }
            
            return updated;
        });
    };

    const handleComponentSelect = (componentName) => {
        const metadata = COMPONENT_METADATA[componentName];
        if (!metadata) return;

        // Page props drive the real page, so they outlive the Page section.
        if (selectedComponent === 'Page') setPageProps(componentProps);

        setSelectedComponent(componentName);
        setComponentProps(componentName === 'Page' ? pageProps : cloneDefaultPropsForComponent(componentName));
    };

    const handleTreeNodeExpand = useCallback((nodeId, isExpanded) => {
        setComponentProps(prev => {
            const previous = Array.isArray(prev.expandedNodes) ? prev.expandedNodes : [];
            const updated = new Set(previous);

            if (isExpanded) {
                updated.add(nodeId);
            } else {
                updated.delete(nodeId);
            }

            return {
                ...prev,
                expandedNodes: Array.from(updated)
            };
        });
    }, [setComponentProps]);

    const handleTreeNodeSelect = useCallback((nodeId, _isSelected, selectedIds) => {
        setComponentProps(prev => ({
            ...prev,
            selectedNodes: Array.isArray(selectedIds) ? selectedIds : []
        }));
    }, [setComponentProps]);

    // Render prop control based on type
    const renderPropControl = (propName, config) => {
        // Handle nested animationConfig properties
        const isNestedConfig = propName.startsWith('animationConfig.');
        const actualPropName = isNestedConfig ? propName.split('.')[1] : propName;
        
        // For animation config props, check if they apply to current animation
        if (isNestedConfig && config.applyTo) {
            const currentAnimation = componentProps.animation;
            if (!config.applyTo.includes(currentAnimation)) {
                return null; // Don't render this control for current animation type
            }
        }
        
        const value = isNestedConfig 
            ? componentProps.animationConfig?.[actualPropName]
            : componentProps[propName];

        const handleChange = (newValue) => {
            if (isNestedConfig) {
                handlePropChange('animationConfig', {
                    ...componentProps.animationConfig,
                    [actualPropName]: newValue
                });
            } else {
                handlePropChange(propName, newValue);
            }
        };

        switch (config.type) {
            case 'boolean':
                return (
                    <Container 
                        layout="flex-column" 
                        align="start" 
                        gap="xs" 
                        padding="none"
                        minWidth="200px"
                        key={propName}
                    >
                        <Switch
                            checked={value || false}
                            onChange={(e) => handleChange(e.target.checked)}
                            label={config.label}
                            size="sm"
                        />
                    </Container>
                );

            case 'select':
                return (
                    <Container 
                        layout="flex-column" 
                        gap="xs" 
                        padding="none"
                        minWidth="200px"
                        key={propName}
                    >
                        <Select
                            label={config.label}
                            value={value === null ? 'null' : value === undefined ? value : String(value)}
                            onChange={(selectedValue) => {
                                // Option values are strings so the Select can search them; map back to the real option
                                const original = config.options.find(opt => (opt === null ? 'null' : String(opt)) === selectedValue);
                                handleChange(original === undefined ? selectedValue : original);
                            }}
                            options={config.options.map(opt => ({
                                value: opt === null ? 'null' : String(opt),
                                label: config.optionLabels?.[opt] || (opt === null ? 'None' : String(opt))
                            }))}
                            size="sm"
                            variant="outline"
                        />
                    </Container>
                );

            case 'number':
                return (
                    <Container 
                        layout="flex-column" 
                        gap="xs" 
                        padding="none"
                        minWidth="200px"
                        key={propName}
                    >
                        <Input
                            type="number"
                            label={config.label}
                            value={value || ''}
                            onChange={(e) => handleChange(parseFloat(e.target.value) || 0)}
                            size="sm"
                            variant="outline"
                            {...(config.min !== undefined && { min: config.min })}
                            {...(config.max !== undefined && { max: config.max })}
                            {...(config.step !== undefined && { step: config.step })}
                        />
                    </Container>
                );

            case 'text':
            default:
                return (
                    <Container 
                        layout="flex-column" 
                        gap="xs" 
                        padding="none"
                        minWidth="200px"
                        key={propName}
                    >
                        <Input
                            type="text"
                            label={config.label}
                            value={value || ''}
                            onChange={(e) => handleChange(e.target.value)}
                            placeholder={config.placeholder}
                            size="sm"
                            variant="outline"
                        />
                    </Container>
                );
        }
    };

    // Render live demo based on selected component - using useMemo for proper re-rendering
    const liveDemo = useMemo(() => {
        const metadata = COMPONENT_METADATA[selectedComponent];
        if (!metadata) return null;

        const ComponentToRender = metadata.component;
        const effectiveProps = componentProps;

        if (selectedComponent === 'Select') {
            return (
                <ComponentToRender
                    {...effectiveProps}
                    onChange={(selectedValue) => handlePropChange('value', selectedValue)}
                />
            );
        }

        if (selectedComponent === 'Switch') {
            return (
                <ComponentToRender
                    {...effectiveProps}
                    onChange={(e) => handlePropChange('checked', e.target.checked)}
                />
            );
        }

        if (selectedComponent === 'Input') {
            return (
                <ComponentToRender
                    {...effectiveProps}
                    onChange={(e) => (e.target.type === 'checkbox'
                        ? handlePropChange('checked', e.target.checked)
                        : handlePropChange('value', e.target.value))}
                />
            );
        }

        if (selectedComponent === 'Button') {
            const { icon, iconPosition, children, ...restProps } = effectiveProps;
            
            return (
                <ComponentToRender {...restProps}>
                    {icon && iconPosition === 'left' && <Icon name={icon} />}
                    {children}
                    {icon && iconPosition === 'right' && <Icon name={icon} />}
                </ComponentToRender>
            );
        }

        if (selectedComponent === 'ButtonGroup') {
            return (
                <ComponentToRender {...effectiveProps}>
                    <Button color="primary">Option 1</Button>
                    <Button color="secondary">Option 2</Button>
                    <Button color="tertiary">Option 3</Button>
                </ComponentToRender>
            );
        }

        if (selectedComponent === 'TreeView') {
            const { genieTrigger, ...treeProps } = effectiveProps;

            return (
                <Container width="100%" maxWidth="400px" padding="none">
                    <ComponentToRender
                        {...treeProps}
                        onNodeExpand={handleTreeNodeExpand}
                        onNodeSelect={handleTreeNodeSelect}
                    />
                </Container>
            );
        }

        if (selectedComponent === 'Data') {
            const { genieTrigger, ...dataProps } = effectiveProps;

            return (
                <Container width="100%" padding="none">
                    {/* Data reads variant and pageSize only on mount, so a change remounts it */}
                    <ComponentToRender
                        key={`${dataProps.variant}-${dataProps.pageSize}`}
                        {...dataProps}
                    />
                </Container>
            );
        }

        if (selectedComponent === 'Editor') {
            return (
                <Container width="100%" minHeight="300px" padding="none">
                    <ComponentToRender
                        {...effectiveProps}
                        onChange={(content) => handlePropChange('content', content)}
                    />
                </Container>
            );
        }

        if (selectedComponent === 'Flow') {
            return (
                <Container width="100%" minHeight="300px" padding="none">
                    {/* Flow reads minimap and backgroundVariant only on mount, so a change remounts it */}
                    <ComponentToRender
                        key={`${effectiveProps.minimap}-${effectiveProps.backgroundVariant}`}
                        {...effectiveProps}
                        onChange={({ nodes, edges }) => {
                            handlePropChange('nodes', nodes);
                            handlePropChange('edges', edges);
                        }}
                    />
                </Container>
            );
        }

        if (selectedComponent === 'Audio') {
            const { title, artist, album } = effectiveProps;

            return (
                <ComponentToRender
                    {...effectiveProps}
                    metadata={{ title, artist, album }}
                    onMetadataSave={(patch) => setComponentProps(prev => ({
                        ...prev,
                        ...Object.fromEntries(['title', 'artist', 'album', 'cover'].filter(key => key in patch).map(key => [key, patch[key]]))
                    }))}
                />
            );
        }

        if (selectedComponent === 'Divider') {
            const vertical = effectiveProps.orientation === 'vertical';

            return (
                <Container
                    layout={vertical ? 'flex' : 'flex-column'}
                    align="stretch"
                    gap="sm"
                    padding="none"
                    width="100%"
                    maxWidth="480px"
                    height={vertical ? '120px' : null}
                >
                    <Typography color="muted" size="sm">{vertical ? 'Left' : 'Above the divider'}</Typography>
                    <ComponentToRender {...effectiveProps} />
                    <Typography color="muted" size="sm">{vertical ? 'Right' : 'Below the divider'}</Typography>
                </Container>
            );
        }

        if (selectedComponent === 'Genie') {
            const close = () => handlePropChange('visible', false);

            return (
                <>
                    <Button ref={genieTriggerRef} onClick={() => handlePropChange('visible', true)}>
                        Open Genie
                    </Button>
                    <ComponentToRender
                        {...effectiveProps}
                        triggerRef={genieTriggerRef}
                        onClose={close}
                        onBackdropClick={close}
                    >
                        <Typography size="sm" weight="semibold">Genie</Typography>
                        <Typography size="sm">Floating content placed next to the button that opened it.</Typography>
                        <Button size="sm" variant="ghost" onClick={close}>Close</Button>
                    </ComponentToRender>
                </>
            );
        }

        if (selectedComponent === 'PdfViewer') {
            return (
                <ComponentToRender
                    {...effectiveProps}
                    onSave={(savedBlob) => handlePropChange('blob', savedBlob)}
                />
            );
        }

        if (selectedComponent === 'Frame') {
            return (
                <Container width="100%" padding="none">
                    <ComponentToRender {...effectiveProps} />
                </Container>
            );
        }

        if (selectedComponent === 'Slides') {
            return (
                <Container layout="flex-column" gap="sm" padding="none" width="100%">
                    <Input
                        type="file"
                        accept=".pptx"
                        size="sm"
                        placeholder="Choose a .pptx file"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            handlePropChange('blob', file);
                            handlePropChange('fileName', file.name);
                        }}
                    />
                    {effectiveProps.blob ? (
                        <ComponentToRender {...effectiveProps} />
                    ) : (
                        <Typography size="sm" color="muted">
                            Choose a .pptx file to show it here. Nothing is uploaded.
                        </Typography>
                    )}
                </Container>
            );
        }

        if (selectedComponent === 'Sheet') {
            return (
                <Container width="100%" padding="none">
                    <ComponentToRender
                        {...effectiveProps}
                        onTextChange={(next) => handlePropChange('text', next)}
                    />
                </Container>
            );
        }

        if (selectedComponent === 'FloatingActionButton') {
            return (
                <Container
                    width="100%"
                    height="300px"
                    padding="md"
                    layout="positioned"
                    style={{
                        border: '1px dashed var(--border-color)',
                        borderRadius: 'var(--border-radius)'
                    }}
                >
                    <Container padding="none" width="100%">
                        <Typography size="sm">
                            FAB is positioned relative to this container
                        </Typography>
                    </Container>
                    <ComponentToRender
                        {...Object.fromEntries(Object.entries(effectiveProps).filter(([name]) => name !== 'helpers'))}
                        {...(effectiveProps.helpers ? { genie: null, actions: DEMO_FAB_ACTIONS } : {})}
                    />
                </Container>
            );
        }

        if (selectedComponent === 'Page') {
            return (
                <Container layout="flex-column" align="center" gap="xs" padding="none">
                    <Icon name="FiLayout" size="lg" color="primary" />
                    <Typography weight="semibold">Page</Typography>
                    <Typography size="sm" color="muted" align="center">
                        These props are applied to the page behind this demo.
                    </Typography>
                </Container>
            );
        }

        if (selectedComponent === 'Card') {
            // Extract layout-related props from componentProps
            const { layout, gap, align, justify, columns, padding, backgroundColor, children, width, height, innerWidth, innerHeight, innerResizable, innerWhich, resizable, genie, genieTrigger, ...restProps } = effectiveProps;
            // The genie belongs to the inner cards; the outer card stays a plain surface. The chosen inner cards' borders can
            // be dragged; the others are never made smaller, only moved by the outer card's layout, and the outer card grows
            // to make room when it is resizable itself.
            const resizableCount = innerWhich === 'all' ? 5 : innerWhich === 'first only' ? 1 : 2;
            const innerSize = (index) => ({ width: innerWidth || undefined, height: innerHeight || undefined, genie, genieTrigger, resizable: innerResizable === 'none' || index >= resizableCount ? false : innerResizable });
            
            return (
                <ComponentToRender
                    layout={layout}
                    gap={gap}
                    align={align}
                    justify={justify}
                    columns={columns}
                    padding={padding}
                    backgroundColor={backgroundColor}
                    width={width || 'fit-content'}
                    height={height || 'fit-content'}
                    resizable={resizable === 'none' ? false : resizable}
                    {...restProps}
                >
                    <Card padding="md" backgroundColor="primary" {...innerSize(0)}>
                        <Typography weight="bold" color="contrast">Primary</Typography>
                    </Card>
                    
                    <Card padding="md" backgroundColor="secondary" {...innerSize(1)}>
                        <Typography weight="bold" color="contrast">Secondary</Typography>
                    </Card>

                    <Card padding="md" backgroundColor="tertiary" {...innerSize(2)}>
                        <Typography weight="bold" color="contrast">Tertiary</Typography>
                    </Card>

                    <Card padding="md" backgroundColor="surface" {...innerSize(3)}>
                        <Typography weight="bold">Surface</Typography>
                    </Card>

                    <Card padding="md" backgroundColor="background" {...innerSize(4)}>
                        <Typography weight="bold">Background</Typography>
                    </Card>
                </ComponentToRender>
            );
        }

        if (selectedComponent === 'Container') {
            // Extract layout-related props from componentProps
            const { layout, align, justify, backgroundColor, children, width, height, resizable, childResizable, ...restProps } = effectiveProps;
            const own = resizable === 'none' ? false : resizable;
            const inner = childResizable === 'none' ? false : childResizable;
            const outline = { border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius)' };

            return (
                <ComponentToRender
                    layout={layout}
                    align={align}
                    justify={justify}
                    backgroundColor={backgroundColor}
                    width={width || "100%"}
                    height={height || "260px"}
                    style={outline}
                    resizable={own}
                    {...restProps}
                >
                    {['First', 'Second', 'Third'].map((name) => (
                        <Container key={name} padding="sm" minWidth="96px" style={outline} resizable={inner}>
                            <Typography color="muted" size="sm">{`${name} container`}</Typography>
                        </Container>
                    ))}
                </ComponentToRender>
            );
        }

        return <ComponentToRender {...effectiveProps} />;
    }, [selectedComponent, componentProps, handleTreeNodeExpand, handleTreeNodeSelect]);

    const componentKeys = Object.keys(COMPONENT_METADATA);
    const metadata = COMPONENT_METADATA[selectedComponent];
    const propEntries = metadata?.propConfigs ? Object.entries(metadata.propConfigs) : [];

    return (
        <Page {...activePageProps}>
            <ButtonGroup
                size="sm"
                spaced
                className="component-selector"
                justify="center"
                width="100%"
            >
                {componentKeys.map((componentName) => (
                    <Button
                        key={componentName}
                        variant={selectedComponent === componentName ? 'solid' : 'ghost'}
                        color={selectedComponent === componentName ? 'primary' : 'secondary'}
                        size="sm"
                        selected={selectedComponent === componentName}
                        onClick={() => handleComponentSelect(componentName)}
                    >
                        {componentName}
                    </Button>
                ))}
            </ButtonGroup>

            {/* Demo and controls layout */}
            <Container layout="flex-column" gap="lg" width="100%">
                {/* Section 2: Live Demo Area */}
                <Container layout="flex-column" gap="none" padding="none" width="100%">
                    <Typography size="xl" weight="bold" color="primary" margin="none">
                        Component Live Demo
                    </Typography>

                    {/* Demo Container */}
                    <Container
                        padding="xl"
                        width="100%"
                        layout="flex"
                        minHeight="60vh"
                        align="center"
                        justify="center"
                        overflow="scroll"
                        style={{
                            border: '2px dashed var(--border-color)',
                            borderRadius: 'var(--border-radius)'
                        }}
                    >
                        
                        {liveDemo}

                        <FloatingActionButton
                            variant="secondary"
                            size="sm"
                            icon="FiCode"
                            position="top-left"
                            parentType="container"
                            snapToEdges={false}
                            genie={{
                                trigger: 'click',
                                variant: 'popover',
                                position: 'auto',
                                content: () => (
                                    <Container
                                        layout="flex-column"
                                        gap="xs"
                                        padding="sm"
                                        width="fit-content"
                                        maxWidth="320px"
                                    >
                                        <Typography size="xs" weight="semibold">
                                            Current Props (JSX)
                                        </Typography>
                                        <Typography
                                            as="pre"
                                            size="xs"
                                            font="monospace"
                                            style={{
                                                whiteSpace: 'pre',
                                                overflowX: 'auto',
                                                overflowY: 'auto',
                                                margin: 0,
                                                maxHeight: '320px'
                                            }}
                                        >
                                            {jsxPreview}
                                        </Typography>
                                    </Container>
                                )
                            }}
                        />
                    </Container>

                </Container>

                {/* Section 3: Props Control Panel */}
                <Container layout="flex" justify="center" align="center" padding="none" width="100%">
                    <Card padding="md" gap="md">
                           <Typography color="primary" size="xl" weight="semibold">
                                Properties
                            </Typography>

                            {/* Props Controls */}
                            <Container
                                layout="flex"
                                gap="sm"
                                padding="xs"
                                wrap
                                align="center"
                                justify="center"
                            >
                                {metadata && propEntries.length > 0 ? (
                                    propEntries.map(([propName, config]) => renderPropControl(propName, config))
                                ) : (
                                    <Typography size="sm">
                                        No configurable props for this component.
                                    </Typography>
                                )}
                            </Container>
                    </Card>
                </Container>
            </Container>

            {/* Theme Switcher FAB */}
            <FloatingActionButton
                position="bottom-right"
                color="primary"
                draggable={true}
                icon="FaPaintBrush"
                genie={{
                    content: (
                        <Container gap="sm">
                            <Typography color="primary">
                                Theme Switcher
                            </Typography>
                            <Switch size="sm" label={`Dark ${themes[currentTheme]?.name || 'theme'}`} checked={mode === 'dark'} onChange={() => setMode(mode === 'dark' ? 'light' : 'dark')} />
                            <Container layout="flex-column" align="stretch" gap="xs">
                                {availableThemes.map((theme) => (
                                    <Button
                                        key={theme}
                                        variant={currentTheme === theme ? "ghost" : "solid"}
                                        size="sm"
                                        onClick={() => switchTheme(theme)}
                                        justify="center"
                                        theme={theme}
                                    >
                                        <Icon name={
                                            theme === 'modern' ? 'FiMonitor' :
                                            theme === 'minimal' ? 'FiCircle' :
                                            theme === 'vibrant' ? 'FiSun' :
                                            theme === 'admin' ? 'FiBriefcase' :
                                            theme === 'pink' ? 'FiHeart' :
                                            'FiSettings'
                                        } />
                                        {themes[theme]?.name || theme}
                                        {currentTheme === theme && (
                                            <Badge color="success" size="sm">Active</Badge>
                                        )}
                                    </Button>
                                ))}
                            </Container>
                        </Container>
                    )
                }}
            />
        </Page>
    );
};

export default ComponentDemoRefactoredNew;
