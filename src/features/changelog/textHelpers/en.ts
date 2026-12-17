import { VersionEntry } from './types';

export const ABOUT_VERSIONS_EN =
    'FINT Flyt is under continuous development. We are continuously adding new functionality and improving the user experience based on feedback from our users. This page describes major changes and bug fixes in Flyt.';

export const VERSION_DATA_EN: VersionEntry[] = [
    {
        heading: 'December 2026',
        updates: [
            {
                title: 'More options for value conversions.',
                text: 'You can now convert to all resources and code lists available in the archive form. Select a value from the list, enter a custom value or use “Build reference with ID” where available. Select “Text” to enter free text directly. “Media type” is available as a source type when the target type is “File format”.',
            },
            {
                title: 'More value conversions in the overview.',
                text: 'The overview now shows 50 value conversions by default. Select “Load more” to fetch more results and add them to the list. You can choose how many results to fetch at a time below the table.',
            },
            {
                title: 'Updated integration overview.',
                text: 'You can now filter by one or more source applications and by status. You can remove individual filters or clear them all above the table. Active integrations appear first. Within each status, integrations are sorted alphabetically by source application and integration name. The overview shows 25 integrations by default. Select “Load more” to see more results.',
            },
            {
                title: 'Clearer error messages.',
                text: 'Flyt now shows an error message when creating an integration, saving a value converting or user access, or retrying an instance fails. Previously nothing happened. When Flyt receives an explanation of the error, it is shown in the message.',
            },
        ],
    },
    {
        heading: 'November 2026',
        updates: [
            {
                title: 'New field for closure method:',
                text: 'You can now select a closure method in the configuration form.',
            },
            {
                title: 'Comments when setting a status manually.',
                text: 'You can now add an optional comment when you set an instance’s status manually. Select “Show comment” next to the status in the instance overview or in the “Comment” column in the history.',
            },
        ],
    },
    {
        heading: 'October 2026',
        updates: [
            {
                title: 'Build references with ID:',
                text: 'In the configuration form, you can now choose reference with ID for some fields. You set the identifier type and value yourself, and see a preview of the address before saving. When you select a ready value from the list, the same information is shown so it is easier to see what is selected.',
            },
            {
                title: 'Easier to set values in text fields:',
                text: 'In fields where you write your own text or pull in metadata, it is now easier to add and edit values.',
            },
            {
                title: 'Updated design in the configuration form:',
                text: 'Fields in the configuration form now follow the same design as the rest of Flyt. The form is more consistent to use, help texts are easier to find, and accessibility has been improved.',
            },
        ],
    },
    {
        heading: 'September 2026',
        updates: [
            {
                title: 'Improved feedback for bulk actions in the instance overview:',
                text: 'When you retry multiple instances at once, you now get a clear message that the instances have been queued for processing. It may take some time before the status updates in the overview, even after you reload the page.',
            },
            {
                title: 'Improved scrolling in the configuration form:',
                text: 'Scrolling in the configuration form is now improved, making it easier to navigate between different parts of the form.',
            },
            {
                title: 'Total events in the instance overview:',
                text: 'The number of events that match the filters is now displayed above the table',
            },
            {
                title: 'Edit value conversions:',
                text: 'It is now possible to edit an existing value conversion directly from the actions menu in the table.',
            },
            {
                title: 'Delete value conversions:',
                text: 'Value conversions can now be deleted from the actions menu in the table.',
            },
            {
                title: 'Sorting of value conversions:',
                text: 'The value converting table now supports sorting by clicking column headers (ID, display name, from type, to type, source application, created, and last modified).',
            },
            {
                title: 'Created and last modified for value conversions:',
                text: 'The value converting table now shows when each value conversion was created and last modified.',
            },
        ],
    },
    {
        heading: 'August 2026',
        updates: [
            {
                title: 'Improved display of error messages on instances:',
                text: 'When you open an error message on an instance event, the text is now easier to read. The explanatory text and the error details are shown separately, making it clearer what went wrong.',
            },
            {
                title: 'Information when older error messages are no longer available:',
                text: 'Error messages for events older than 60 days can no longer be displayed. You now get an explanation of why the message is missing, while the event itself remains visible in the list.',
            }
        ],
    },
    {
        heading: 'July 2026',
        updates: [
            {
                title: 'Improved overview in the configuration form:',
                text: 'The list of metadata and value conversions can now be collapsed and expanded as needed. In addition, several minor improvements have been made to the design and user experience.',
            },
            {
                title: 'Easier to find value conversions:',
                text: 'Value conversions are now displayed in alphabetical order.',
            },
        ],
    },
    {
        heading: 'May 2026',
        updates: [
            {
                title: 'Clearer error messages in configuration setup:',
                text: 'Error messages during configuration saving have been improved. It is now clearer which field contains an error, and whether it is caused by outdated references.',
            },
            {
                title: 'Improved feedback when saving configurations:',
                text: 'The form now clearly indicates when a save is in progress, and provides clear feedback on whether the save was successful or not.',
            },
            {
                title: 'Improved design for versions and drafts:',
                text: 'The tables for versions and drafts have been simplified. The active version is clearly highlighted, and the ID column has been removed. The ID is still available in the menu for each configuration.',
            },
            {
                title: 'Support for deleting drafts:',
                text: 'It is now possible to delete draft configurations.',
            },
        ],
    },
    {
        heading: 'February 2026',
        updates: [
            {
                title: 'New toolbar above the instance table:',
                text: 'The filter has now been moved into a toolbar together with several new features. Active filters are clearly displayed, and they can be removed individually.',
            },
            {
                title: 'Process multiple instances at the same time:',
                text: 'It is now possible to select multiple instances in the table and process them together. For now, only re-running is supported, and only instances that qualify for re-run will be affected.',
            },
            {
                title: 'Display more instances:',
                text: 'It is now possible to choose to display up to 1000 instances in the table at once.',
            },
            {
                text: 'Source applications are now retrieved and filtered based on availability and user access.',
            },
            {
                text: 'The page previously called ‘Versions’ is now named ‘Changelog’.',
            },
        ],
    },
    {
        heading: 'January 2026',
        updates: [
            {
                title: 'Visual changes:',
                text: 'Several borders around tables and elements have been removed, and color usage has been adjusted to better align with the Novari profile.',
            },
            {
                title: 'Dashboard:',
                text: 'New design and optimized data retrieval for faster loading.',
            },
            {
                title: 'Table performance:',
                text: 'Tables now load significantly faster with reduced waiting time before display.',
            },
            {
                title: 'Table loading design:',
                text: 'A new loading indicator ensures the table is visible before all data is fully loaded.',
            },
            {
                title: 'Filtering in the instance table:',
                text: 'The side panel has been replaced by a modal. The filter button now shows the number of active filters.',
            },
            {
                title: 'Configuration page:',
                text: 'Minor visual adjustments for a more consistent look.',
            },
            {
                title: 'Layout:',
                text: 'All pages now follow a unified layout for consistent element placement.',
            },
            {
                title: 'Comments in configuration version tables:',
                text: 'Long comments are now truncated with ellipsis to prevent layout issues that previously hid the action button.',
            },
        ],
    },
    {
        heading: 'December 2025',
        updates: [
            {
                text: 'Refactoring of packages and version updates.',
            },
        ],
    },
    {
        heading: 'October 2025',
        updates: [
            { text: 'You can now see who changed a configuration and when the change was made.' },
        ],
    },
    {
        heading: 'June 2025',
        updates: [
            {
                text: 'The form for creating a new integration has been updated so that you can no longer select an integration from a source that already exists. The integration will be visible in the dropdown, but not selectable.',
            },
            {
                text: 'Additionally, the same form has been improved with several small changes to enhance usability.',
            },
        ],
    },
    {
        heading: 'May 2025',
        updates: [
            { text: 'It is now possible to log out of FLYT via a button in the menu.' },
            { text: 'Small design improvements to the menu.' },
            { text: 'Cleanup of version logs in various languages' },
        ],
    },
    {
        heading: 'April 2025',
        updates: [
            { text: 'Support for filtering in the instance overview' },
            { text: 'Added more details to the dashboard for various statuses on instances' },
        ],
    },
    {
        heading: 'February 2025',
        updates: [
            { text: 'Converted to the new Novari theme' },
            { text: 'Moved scroll bars to the window, set focus' },
        ],
    },
    {
        heading: 'October 2024',
        updates: [
            { text: 'Support for VIGO OT' },
            { text: 'Added better and more precise error handling' },
        ],
    },
    {
        heading: 'September 2024',
        updates: [
            { text: 'Deletion of cached instances' },
            { text: 'Added access control for source application' },
        ],
    },
    {
        heading: 'August 2024',
        updates: [{ text: 'Added manual handling of instances' }],
    },
    {
        heading: 'April 2024',
        updates: [
            {
                title: '10.4:',
                text: 'Creating a new value conversion requires unique name to make them easier to use in configurations',
            },
        ],
    },
    {
        heading: 'February 2024',
        updates: [
            {
                title: '3.2:',
                text: 'Name change in configuration view, "dynamic value/field" changed to "custom value/field"',
            },
        ],
    },
    {
        heading: 'January 2024',
        updates: [
            {
                title: '20.1:',
                text: 'Added option to choose to show multiple instances and integrations per page in the data tables',
            },
            {
                title: '11.1:',
                text: 'Removed menu option for "New" and created button for new integration in the integrations page',
            },
            {
                title: '5.1:',
                text: 'New/updated design of the new integration and configuration pages, language selection on the menu bar',
            },
            {
                title: '5.1:',
                text: 'New look on the Dashboard - Content from the support page is now here',
            },
        ],
    },
    {
        heading: 'December 2023',
        updates: [
            { title: '27.12:', text: 'Added support for English language in Flyt' },
            { title: '12.12:', text: 'New design of the integration overview' },
            { title: '11.12:', text: 'Added support for Nynorsk language in Flyt' },
            {
                title: '8.12:',
                text: 'Improved display of value conversion with multiple values. New design of the instance page where all information is consolidated on one surface.',
            },
            {
                title: '1.12:',
                text: "Added a new page displaying versions and what's new in Flyt",
            },
        ],
    },
    {
        heading: 'November 2023',
        updates: [
            {
                title: '30.11:',
                text: 'New design of the value conversion page and updated error messages for instances that failed upon submission',
            },
            { title: '27.11:', text: 'New design of the support page' },
            {
                title: '23.11:',
                text: 'Various bug fixes and some changes to the user interface',
            },
        ],
    },
];
