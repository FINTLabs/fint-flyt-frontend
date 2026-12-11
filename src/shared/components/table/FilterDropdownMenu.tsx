import { ActionMenu, BodyShort, Button, HGrid, HStack, VStack } from '@navikt/ds-react';
import { ReactNode, useCallback, useState } from 'react';

import { ChevronDownIcon, ChevronRightIcon, FilterIcon } from '../icons';

export type FilterDropdownSection = {
    id: string;
    label: string;
    content: ReactNode;
};

type Props = {
    className?: string;
    sections: FilterDropdownSection[];
    defaultActiveId: string;
    numberOfActiveFilters: number;
    triggerLabel: string;
    clearLabel: string;
    searchLabel: string;
    onOpen?: () => void;
    onClear: () => void;
    onSave: () => void;
};

export function FilterDropdownMenu({
    className,
    sections,
    defaultActiveId,
    numberOfActiveFilters,
    triggerLabel,
    clearLabel,
    searchLabel,
    onOpen,
    onClear,
    onSave,
}: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeItem, setActiveItem] = useState(defaultActiveId);

    const changeActiveItem = useCallback((cardId: string) => {
        setActiveItem(cardId);
    }, []);

    const activeSection = sections.find((section) => section.id === activeItem);

    return (
        <ActionMenu
            open={isOpen}
            onOpenChange={(open) => {
                if (open) onOpen?.();
                setIsOpen(open);
            }}
        >
            <ActionMenu.Trigger data-testid="filters-form-button">
                <Button
                    data-color="neutral"
                    variant="secondary-neutral"
                    icon={<ChevronDownIcon aria-hidden />}
                    iconPosition="right"
                    size="small"
                    className={`table-toolbar-button left ${numberOfActiveFilters ? 'toggled' : ''}`}
                >
                    <HStack gap="space-4" wrap={false}>
                        <FilterIcon aria-hidden fontSize="1.2rem" />
                        {triggerLabel}
                    </HStack>
                </Button>
            </ActionMenu.Trigger>
            <ActionMenu.Content
                className={['filter-toolbar-menu-content', className].filter(Boolean).join(' ')}
                data-testid="filters-form"
            >
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        onSave();
                        setIsOpen(false);
                    }}
                >
                    <VStack>
                        <HGrid columns={2}>
                            <VStack className="filter-menu-options" paddingBlock="space-0 space-16">
                                {sections.map((section) => (
                                    <FilterMenuButton
                                        key={section.id}
                                        id={section.id}
                                        label={section.label}
                                        onOpen={changeActiveItem}
                                        activeItem={activeItem}
                                    />
                                ))}
                            </VStack>
                            <VStack padding="space-16" className="filter-menu-filters">
                                {activeSection?.content}
                            </VStack>
                        </HGrid>
                        <HStack className="filter-menu-actions" gap="space-16" justify="end" padding="space-8">
                            <Button
                                variant="secondary"
                                type="button"
                                size="small"
                                onClick={() => {
                                    onClear();
                                    setIsOpen(false);
                                }}
                            >
                                {clearLabel}
                            </Button>
                            <Button size="small" data-testid="filters-submit" type="submit">
                                {searchLabel}
                            </Button>
                        </HStack>
                    </VStack>
                </form>
            </ActionMenu.Content>
        </ActionMenu>
    );
}

type FilterMenuButtonProps = {
    id: string;
    label: string;
    onOpen: (cardId: string) => void;
    activeItem: string | null;
};

function FilterMenuButton({ id, label, onOpen, activeItem }: FilterMenuButtonProps) {
    return (
        <Button
            type="button"
            variant="tertiary-neutral"
            iconPosition="right"
            onClick={() => onOpen(id)}
            icon={<ChevronRightIcon aria-hidden />}
            className={activeItem === id ? 'filter-menu-toggled-item' : ''}
            style={{
                width: '100%',
                justifyContent: 'space-between',
                textAlign: 'left',
            }}
            data-testid={`${id}-filter`}
        >
            <BodyShort>{label}</BodyShort>
        </Button>
    );
}
