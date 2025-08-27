// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
import 'package:flutter_test/flutter_test.dart';
import 'package:learn_or_die/main.dart';

void main() {
  testWidgets('App loads correctly', (WidgetTester tester) async {
    // Build the app and trigger a frame.
    await tester.pumpWidget(MyApp());

    // Example check: Verify if Start button or text appears.
    expect(find.text('Start'), findsOneWidget);
  });
}
