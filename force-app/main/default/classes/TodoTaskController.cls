
public with sharing class TodoTaskController {

    // 1. Retrieve tasks with user permissions
    @AuraEnabled(cacheable=true)
    public static List<Todo_Task__c> getTasks() {

        return [
            SELECT Id, Name, Description__c,
                   Priority__c, Status__c, Due_Date__c
            FROM Todo_Task__c
            WITH USER_MODE
            ORDER BY CreatedDate DESC
        ];
    }

    // 2. Create task with user permissions
    @AuraEnabled
    public static void createTask(
        String taskName,
        String description,
        String priority,
        Date dueDate
    ) {

        if (String.isBlank(taskName)) {
            throw new AuraHandledException(
                'Task name is required.'
            );
        }

        Todo_Task__c newTask = new Todo_Task__c();

        newTask.Name = taskName.trim();
        newTask.Description__c = description;
        newTask.Priority__c =
            String.isBlank(priority) ? 'Medium' : priority;
        newTask.Status__c = 'Pending';
        newTask.Due_Date__c = dueDate;

        insert as user newTask;
    }

    // 3. Complete task with user permissions
    @AuraEnabled
    public static void completeTask(Id taskId) {

        Todo_Task__c task = [
            SELECT Id, Status__c
            FROM Todo_Task__c
            WHERE Id = :taskId
            WITH USER_MODE
            LIMIT 1
        ];

        task.Status__c = 'Completed';

        update as user task;
    }

    // 4. Delete task with user permissions
    @AuraEnabled
    public static void deleteTask(Id taskId) {

        Todo_Task__c task = [
            SELECT Id
            FROM Todo_Task__c
            WHERE Id = :taskId
            WITH USER_MODE
            LIMIT 1
        ];

        delete as user task;
    }
}
