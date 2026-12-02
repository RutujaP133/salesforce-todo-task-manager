@IsTest
private class TodoTaskControllerTest {

    @IsTest
    static void testGetTasks() {

        Todo_Task__c task = new Todo_Task__c(
            Name = 'Java Assignment',
            Description__c = 'Practice Java basics',
            Priority__c = 'High',
            Status__c = 'Pending',
            Due_Date__c = Date.today().addDays(2)
        );
        insert task;

        Test.startTest();
        List<Todo_Task__c> result = TodoTaskController.getTasks();
        Test.stopTest();

        System.assertEquals(1, result.size());
        System.assertEquals('Java Assignment', result[0].Name);
    }

    @IsTest
    static void testCreateTask() {

        Test.startTest();
        TodoTaskController.createTask(
            'Salesforce Assignment',
            'Practice Apex and LWC',
            'High',
            Date.today().addDays(3)
        );
        Test.stopTest();

        Todo_Task__c createdTask = [
            SELECT Name, Priority__c, Status__c, Description__c
            FROM Todo_Task__c
            WHERE Name = 'Salesforce Assignment'
            LIMIT 1
        ];

        System.assertEquals('Salesforce Assignment', createdTask.Name);
        System.assertEquals('High', createdTask.Priority__c);
        System.assertEquals('Pending', createdTask.Status__c);
        System.assertEquals('Practice Apex and LWC', createdTask.Description__c);
    }

    @IsTest
    static void testCreateTaskDefaults() {

        Test.startTest();
        TodoTaskController.createTask(
            'Default Task', null, null, null
        );
        Test.stopTest();

        Todo_Task__c createdTask = [
            SELECT Priority__c, Status__c
            FROM Todo_Task__c
            WHERE Name = 'Default Task'
            LIMIT 1
        ];

        System.assertEquals('Medium', createdTask.Priority__c);
        System.assertEquals('Pending', createdTask.Status__c);
    }

    @IsTest
    static void testCompleteTask() {

        Todo_Task__c task = new Todo_Task__c(
            Name = 'Complete Assignment',
            Priority__c = 'Medium',
            Status__c = 'In Progress'
        );
        insert task;

        Test.startTest();
        TodoTaskController.completeTask(task.Id);
        Test.stopTest();

        Todo_Task__c updatedTask = [
            SELECT Status__c
            FROM Todo_Task__c
            WHERE Id = :task.Id
        ];

        System.assertEquals('Completed', updatedTask.Status__c);
    }

    @IsTest
    static void testDeleteTask() {

        Todo_Task__c task = new Todo_Task__c(
            Name = 'Delete Assignment',
            Priority__c = 'Low',
            Status__c = 'Pending'
        );
        insert task;

        Test.startTest();
        TodoTaskController.deleteTask(task.Id);
        Test.stopTest();

        Integer remainingTasks = [
            SELECT COUNT()
            FROM Todo_Task__c
            WHERE Id = :task.Id
        ];

        System.assertEquals(0, remainingTasks);
    }

    @IsTest
    static void testBlankTaskName() {

        Boolean exceptionThrown = false;

        Test.startTest();

        try {
            TodoTaskController.createTask(
                '   ',
                'Test Description',
                'Medium',
                null
            );
        } catch (AuraHandledException e) {
            exceptionThrown = true;
        }

        Test.stopTest();

        System.assert(
            exceptionThrown,
            'Blank task name should throw an exception.'
        );
    }
}