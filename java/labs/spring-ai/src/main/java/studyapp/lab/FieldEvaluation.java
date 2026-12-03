package studyapp.lab;

import java.util.List;
import java.util.Objects;

public final class FieldEvaluation {
    private FieldEvaluation() {}

    public static Score score(List<Case> cases) {
        if (cases.isEmpty()) {
            throw new IllegalArgumentException("Use at least one labeled case");
        }
        int correct = 0;
        int unsupported = 0;
        for (Case item : cases) {
            if (Objects.equals(item.expectedCents(), item.predictedCents())) {
                correct++;
            }
            if (item.predictedCents() != null && !item.supportedBySource()) {
                unsupported++;
            }
        }
        return new Score(cases.size(), correct, unsupported);
    }

    public record Case(Integer expectedCents, Integer predictedCents, boolean supportedBySource) {}

    public record Score(int total, int correct, int unsupported) {
        public double exactMatch() {
            return (double) correct / total;
        }
    }
}
