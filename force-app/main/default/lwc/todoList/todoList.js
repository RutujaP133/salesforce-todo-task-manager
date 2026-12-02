
import { LightningElement, wire } from 'lwc';

import getTasks from '@salesforce/apex/TodoTaskController.getTasks';
import createTask from '@salesforce/apex/TodoTaskController.createTask';
import completeTask from '@salesforce/apex/TodoTaskController.completeTask';
import deleteTask from '@salesforce/apex/TodoTaskController.deleteTask';

import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import LightningConfirm from 'lightning/confirm';

export default class TodoList extends LightningElement {

    // Form variables
    taskName = '';
    description = '';
    priority = 'Medium';
    dueDate = '';

    // Application variables
    tasks = [];
    isLoading = false;
    statusFilter = 'All';
    wiredTasksResult;

    // Priority options
    get priorityOptions() {
        return [
            { label: 'High', value: 'High' },
            { label: 'Medium', value: 'Medium' },
            { label: 'Low', value: 'Low' }
        ];
    }

    // Status filter options
    get statusFilterOptions() {
        return [
            { label: 'All Tasks', value: 'All' },
            { label: 'Pending', value: 'Pending' },
            { label: 'In Progress', value: 'In Progress' },
            { label: 'Completed', value: 'Completed' }
        ];
    }

    // Retrieve tasks from Salesforce
    @wire(getTasks)
    wiredTasks(result) {

        this.wiredTasksResult = result;

        if (result.data) {

            this.tasks = result.data.map(task => {

                const priority =
                    (task.Priority__c || 'Medium').toLowerCase();

                const status =
                    (task.Status__c || 'Pending')
                    .toLowerCase()
                    .replace(/\s+/g, '-');

                return {
                    ...task,

                    isCompleted:
                        task.Status__c === 'Completed',

                    priorityClass:
                        `priority-pill priority-${priority}`,

                    statusClass:
                        `status-pill status-${status}`
                };
            });

        } else if (result.error) {

            this.showToast(
                'Error',
                this.getErrorMessage(result.error),
                'error'
            );
        }
    }

    // Total task count
    get totalTasks() {
        return this.tasks.length;
    }

    // Active task count
    get activeTasks() {
        return this.tasks.filter(
            task => task.Status__c !== 'Completed'
        ).length;
    }

    // Completed task count
    get completedTasks() {
        return this.tasks.filter(
            task => task.Status__c === 'Completed'
        ).length;
    }

    // Filter tasks by status
    get filteredTasks() {

        if (this.statusFilter === 'All') {
            return this.tasks;
        }

        return this.tasks.filter(
            task => task.Status__c === this.statusFilter
        );
    }

    // Check if tasks are available
    get hasTasks() {
        return this.filteredTasks.length > 0;
    }

    // Empty state message
    get emptyMessage() {

        return this.tasks.length === 0
            ? 'No tasks created yet. Add your first task!'
            : 'No tasks found for this filter.';
    }

    // Handle form inputs
    handleInputChange(event) {

        const fieldName = event.target.name;

        this[fieldName] = event.target.value;
    }

    // Handle status filter
    handleFilterChange(event) {

        this.statusFilter = event.detail.value;
    }

    // Refresh task records
    async handleRefresh() {

        if (!this.wiredTasksResult) {
            return;
        }

        this.isLoading = true;

        try {

            await refreshApex(this.wiredTasksResult);

            this.showToast(
                'Success',
                'Task list refreshed successfully!',
                'success'
            );

        } catch (error) {

            this.showToast(
                'Error',
                this.getErrorMessage(error),
                'error'
            );

        } finally {

            this.isLoading = false;
        }
    }

    // Create a new task
    async handleCreateTask() {

        if (!this.taskName || !this.taskName.trim()) {

            this.showToast(
                'Warning',
                'Please enter a task name.',
                'warning'
            );

            return;
        }

        this.isLoading = true;

        try {

            await createTask({

                taskName: this.taskName.trim(),
                description: this.description,
                priority: this.priority,
                dueDate: this.dueDate || null

            });

            // Reset form
            this.taskName = '';
            this.description = '';
            this.priority = 'Medium';
            this.dueDate = '';

            // Refresh task records
            await refreshApex(this.wiredTasksResult);

            this.showToast(
                'Success',
                'Task created successfully!',
                'success'
            );

        } catch (error) {

            this.showToast(
                'Error',
                this.getErrorMessage(error),
                'error'
            );

        } finally {

            this.isLoading = false;
        }
    }

    // Mark task as completed
    async handleComplete(event) {

        const taskId = event.currentTarget.dataset.id;

        this.isLoading = true;

        try {

            await completeTask({ taskId });

            await refreshApex(this.wiredTasksResult);

            this.showToast(
                'Success',
                'Task marked as completed!',
                'success'
            );

        } catch (error) {

            this.showToast(
                'Error',
                this.getErrorMessage(error),
                'error'
            );

        } finally {

            this.isLoading = false;
        }
    }

    // Delete task with confirmation
    async handleDelete(event) {

        const taskId = event.currentTarget.dataset.id;

        const confirmed = await LightningConfirm.open({

            label: 'Confirm Delete',

            message:
                'Are you sure you want to delete this task? This action cannot be undone.',

            variant: 'headerless'

        });

        // Stop if user cancels
        if (!confirmed) {
            return;
        }

        this.isLoading = true;

        try {

            await deleteTask({ taskId });

            await refreshApex(this.wiredTasksResult);

            this.showToast(
                'Success',
                'Task deleted successfully!',
                'success'
            );

        } catch (error) {

            this.showToast(
                'Error',
                this.getErrorMessage(error),
                'error'
            );

        } finally {

            this.isLoading = false;
        }
    }

    // Display toast notifications
    showToast(title, message, variant) {

        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }

    // Handle error messages
    getErrorMessage(error) {

        if (Array.isArray(error?.body)) {

            return error.body
                .map(item => item.message)
                .join(', ');
        }

        return error?.body?.message ||
               error?.message ||
               'Something went wrong.';
    }
}
